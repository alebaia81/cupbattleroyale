import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Matter from 'matter-js';
import { ArrowLeft, ChevronDown, Download, ListOrdered, Search, Target, Trophy, X } from 'lucide-react';
import { ARENA_THEMES, PRESET_META } from '../data/presets';
import {
  EliminationEvent,
  GameState,
  PodiumEntry,
  PredictionResult,
  PresetPackId,
  RankingEntry,
  RenderedContestant,
  SimulationConfig,
  StageBanner,
  TournamentBannerInfo,
  WinnerInfo,
} from '../types/arena';
import { downloadPodiumPoster, drawRecordingHud, HudCompositeState } from '../utils/podiumCard';
import { soundEngine } from '../utils/soundEngine';

export const STAGE_WIDTH = 540;
export const STAGE_HEIGHT = 960;
const RING_CENTER_X = 270;
const RING_CENTER_Y = 540;
const RING_RADIUS = 250;
const WALL_THICKNESS = 28;
const INNER_WALL_THICKNESS = 18;
const SEGMENT_COUNT = 68;
const INNER_SEGMENT_COUNT = 44;
const INNER_RING_RATIO = 0.56;
const SUB_STEPS = 4;

interface BallEntry {
  body: Matter.Body;
  contestant: RenderedContestant;
  radius: number;
  pitchOffset: number;
  trail: { x: number; y: number }[];
}

interface WallSegment {
  body: Matter.Body;
  baseAngle: number;
  currentWidth: number;
}

interface BumperNode {
  body: Matter.Body;
  baseAngle: number;
  orbitRadius: number;
  radius: number;
  hitFlash: number;
}

interface BurstParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  decay: number;
}

interface ExitFlash {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  color: string;
  angle: number;
  spin: number;
  alpha: number;
}

interface DustSpec {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
}

interface ShockwaveRing {
  radius: number;
  maxRadius: number;
  alpha: number;
}

export interface ArenaStageProps {
  config: SimulationConfig;
  contestants: RenderedContestant[];
  allContestants: RenderedContestant[];
  gameState: GameState;
  resetSignal: number;
  recordToggleSignal: number;
  countdownValue: string | null;
  lastElimination: EliminationEvent | null;
  remainingCount: number;
  winnerInfo: WinnerInfo | null;
  tournamentInfo: TournamentBannerInfo | null;
  groupQualifiers: RenderedContestant[] | null;
  onRemainingChange: (remaining: number) => void;
  onElimination: (event: EliminationEvent) => void;
  onWinner: (winner: WinnerInfo) => void;
  onGroupComplete: (survivors: RenderedContestant[]) => void;
  onNextTournamentRound: () => void;
  onRecordingChange: (recording: boolean) => void;
  onPlayAgain: () => void;
  onBackToMenu: () => void;
  onStartFromIdle: () => void;
  onSkipCountdown: () => void;
  onQuickSelectPreset: (pack: Exclude<PresetPackId, 'custom'>) => void;
  onQuickSetPrediction: (id: string | null) => void;
}

export function getEffectiveBallRadius(desiredRadius: number, count: number): number {
  const maxFit = Math.floor((RING_RADIUS - 12) * Math.sqrt(0.8 / Math.max(1, count)));
  return Math.max(8, Math.min(desiredRadius, maxFit));
}

function createDust(): DustSpec[] {
  const dust: DustSpec[] = [];
  for (let i = 0; i < 40; i++) {
    dust.push({
      x: Math.random() * STAGE_WIDTH,
      y: Math.random() * STAGE_HEIGHT,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -0.1 - Math.random() * 0.25,
      r: 0.7 + Math.random() * 1.6,
      alpha: 0.12 + Math.random() * 0.35,
    });
  }
  return dust;
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function lerpChannel(a: number, b: number, t: number): number {
  return Math.round(a + (b - a) * t);
}

function drawGoldStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number
): void {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

export const ArenaStage: React.FC<ArenaStageProps> = ({
  config,
  contestants,
  allContestants,
  gameState,
  resetSignal,
  recordToggleSignal,
  countdownValue,
  lastElimination,
  remainingCount,
  winnerInfo,
  tournamentInfo,
  groupQualifiers,
  onRemainingChange,
  onElimination,
  onWinner,
  onGroupComplete,
  onNextTournamentRound,
  onRecordingChange,
  onPlayAgain,
  onBackToMenu,
  onStartFromIdle,
  onSkipCountdown,
  onQuickSelectPreset,
  onQuickSetPrediction,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [activeBanner, setActiveBanner] = useState<StageBanner | null>(null);
  const bannerTimerRef = useRef<number | null>(null);
  const [showFullRanking, setShowFullRanking] = useState(false);
  const [rankingSearch, setRankingSearch] = useState('');
  const [quickModal, setQuickModal] = useState<'preset' | 'prediction' | null>(null);
  const [quickPredSearch, setQuickPredSearch] = useState('');

  const triggerBanner = useCallback(
    (label: string, accent: StageBanner['accent'], sublabel?: string) => {
      if (bannerTimerRef.current) {
        window.clearTimeout(bannerTimerRef.current);
      }
      setActiveBanner({
        id: `${label}-${Date.now()}`,
        label,
        sublabel,
        accent,
      });
      bannerTimerRef.current = window.setTimeout(() => {
        setActiveBanner(null);
        bannerTimerRef.current = null;
      }, 2400);
    },
    []
  );

  useEffect(() => {
    if (gameState !== 'RUNNING') {
      if (bannerTimerRef.current) {
        window.clearTimeout(bannerTimerRef.current);
        bannerTimerRef.current = null;
      }
      setActiveBanner(null);
    }
    if (gameState !== 'WINNER') {
      setShowFullRanking(false);
      setRankingSearch('');
    }
    if (gameState !== 'IDLE') {
      setQuickModal(null);
    }
  }, [gameState]);

  useEffect(() => {
    return () => {
      if (bannerTimerRef.current) {
        window.clearTimeout(bannerTimerRef.current);
      }
    };
  }, []);

  const sortedQuickContestants = useMemo(() => {
    const sorted = [...allContestants].sort((a, b) =>
      a.name.localeCompare(b.name, 'it', { sensitivity: 'base' })
    );
    const q = quickPredSearch.trim().toLowerCase();
    if (!q) return sorted;
    return sorted.filter(
      (c) => c.name.toLowerCase().includes(q) || c.shortCode.toLowerCase().includes(q)
    );
  }, [allContestants, quickPredSearch]);

  const predictedContestant = useMemo(
    () => (config.predictionId ? allContestants.find((c) => c.id === config.predictionId) ?? null : null),
    [allContestants, config.predictionId]
  );

  const filteredRanking = useMemo(() => {
    if (!winnerInfo) return [];
    const q = rankingSearch.trim().toLowerCase();
    if (!q) return winnerInfo.fullRanking;
    return winnerInfo.fullRanking.filter(
      (e) =>
        e.contestant.name.toLowerCase().includes(q) ||
        e.contestant.shortCode.toLowerCase().includes(q)
    );
  }, [winnerInfo, rankingSearch]);

  const configRef = useRef(config);
  configRef.current = config;

  const gameStateRef = useRef(gameState);
  gameStateRef.current = gameState;

  const tournamentInfoRef = useRef(tournamentInfo);
  tournamentInfoRef.current = tournamentInfo;

  const callbacksRef = useRef({
    onRemainingChange,
    onElimination,
    onWinner,
    onGroupComplete,
    onRecordingChange,
    triggerBanner,
  });
  callbacksRef.current = {
    onRemainingChange,
    onElimination,
    onWinner,
    onGroupComplete,
    onRecordingChange,
    triggerBanner,
  };

  const hudRef = useRef<HudCompositeState>({
    config,
    gameState,
    remainingCount,
    countdownValue,
    lastElimination,
    winnerInfo,
    activeBanner,
    tournamentInfo,
  });
  hudRef.current = {
    config,
    gameState,
    remainingCount,
    countdownValue,
    lastElimination,
    winnerInfo,
    activeBanner,
    tournamentInfo,
  };

  const recorderRef = useRef<{
    mediaRecorder: MediaRecorder;
    captureCanvas: HTMLCanvasElement;
    captureCtx: CanvasRenderingContext2D;
    stream: MediaStream;
  } | null>(null);

  const contestantsRef = useRef(contestants);
  contestantsRef.current = contestants;

  const rosterKey = contestants
    .slice(0, config.contestantCount)
    .map((c) => c.id)
    .join('|');

  const simRef = useRef<{
    engine: Matter.Engine;
    balls: Map<number, BallEntry>;
    walls: WallSegment[];
    innerWalls: WallSegment[];
    bumpers: BumperNode[];
    ringAngle: number;
    innerRingAngle: number;
    bumperOrbitAngle: number;
    currentRingRadius: number;
    outerSegStep: number;
    innerSegStep: number;
    particles: BurstParticle[];
    flashes: ExitFlash[];
    shockwaves: ShockwaveRing[];
    confetti: ConfettiPiece[];
    dust: DustSpec[];
    timeScale: number;
    slowMoFinaleActive: boolean;
    ringPulse: number;
    gapGlow: number;
    shakeIntensity: number;
    directionSign: number;
    suddenDeathActive: boolean;
    suddenDeathBlend: number;
    flipFlash: number;
    lastFlipMs: number;
    lastTensionBeatMs: number;
    tensionStep: number;
    eliminationsSinceShockwave: number;
    simElapsedMs: number;
    totalInitial: number;
    winnerTriggered: boolean;
    ballRadius: number;
    eliminationOrder: { contestant: RenderedContestant; timeSec: number }[];
    predictionTracked: { contestant: RenderedContestant; rank: number; timeSec: number } | null;
  } | null>(null);

  // Initialize / rebuild Matter world whenever contestants or resetSignal changes
  useEffect(() => {
    const resolver = Matter.Resolver as unknown as {
      _restingThresh: number;
      _restingThreshTangent: number;
    };
    resolver._restingThresh = 0.04;
    resolver._restingThreshTangent = 0.04;

    const engine = Matter.Engine.create({
      positionIterations: 8,
      velocityIterations: 6,
      constraintIterations: 2,
    });
    engine.gravity.x = 0;
    engine.gravity.y = configRef.current.gravity;
    engine.gravity.scale = 0.001 * SUB_STEPS * 0.85;

    const initialRingAngle = Math.random() * Math.PI * 2;
    const initialInnerRingAngle = Math.random() * Math.PI * 2;
    const gapRad = (configRef.current.gapDegrees * Math.PI) / 180;
    const arcSpan = Math.PI * 2 - gapRad;
    const rMid = RING_RADIUS + WALL_THICKNESS / 2;
    const segStep = arcSpan / SEGMENT_COUNT;
    const segWidth = segStep * rMid + 5;

    const walls: WallSegment[] = [];
    for (let i = 0; i < SEGMENT_COUNT; i++) {
      const baseAngle = gapRad / 2 + (i + 0.5) * segStep;
      const theta = initialRingAngle + baseAngle;
      const x = RING_CENTER_X + rMid * Math.cos(theta);
      const y = RING_CENTER_Y + rMid * Math.sin(theta);

      const isEndCap = i === 0 || i === SEGMENT_COUNT - 1;
      const seg = Matter.Bodies.rectangle(x, y, segWidth, WALL_THICKNESS, {
        isStatic: true,
        angle: theta + Math.PI / 2,
        restitution: configRef.current.restitution,
        friction: 0,
        frictionStatic: 0,
        slop: 0.005,
        chamfer: isEndCap ? { radius: 8 } : undefined,
        label: 'ring-wall',
      });
      walls.push({ body: seg, baseAngle, currentWidth: segWidth });
    }

    const innerWalls: WallSegment[] = [];
    const innerRingRadius = RING_RADIUS * INNER_RING_RATIO;
    let innerStep = 0;
    if (configRef.current.doubleRingEnabled) {
      const innerGapRad = Math.min(Math.PI * 0.78, Math.max(gapRad * 1.4, (64 * Math.PI) / 180));
      const innerArcSpan = Math.PI * 2 - innerGapRad;
      const innerRMid = innerRingRadius + INNER_WALL_THICKNESS / 2;
      innerStep = innerArcSpan / INNER_SEGMENT_COUNT;
      const innerSegWidth = innerStep * innerRMid + 4;

      for (let i = 0; i < INNER_SEGMENT_COUNT; i++) {
        const baseAngle = innerGapRad / 2 + (i + 0.5) * innerStep;
        const theta = initialInnerRingAngle + baseAngle;
        const x = RING_CENTER_X + innerRMid * Math.cos(theta);
        const y = RING_CENTER_Y + innerRMid * Math.sin(theta);
        const isEndCap = i === 0 || i === INNER_SEGMENT_COUNT - 1;
        const seg = Matter.Bodies.rectangle(x, y, innerSegWidth, INNER_WALL_THICKNESS, {
          isStatic: true,
          angle: theta + Math.PI / 2,
          restitution: configRef.current.restitution,
          friction: 0,
          frictionStatic: 0,
          slop: 0.005,
          chamfer: isEndCap ? { radius: 6 } : undefined,
          label: 'inner-ring-wall',
        });
        innerWalls.push({ body: seg, baseAngle, currentWidth: innerSegWidth });
      }
    }

    const bumpers: BumperNode[] = [];
    const initialBumperOrbitAngle = Math.random() * Math.PI * 2;
    if (configRef.current.pinballBumpersEnabled) {
      const bumperCount = 3;
      const orbitRadius = configRef.current.doubleRingEnabled ? 66 : 94;
      const bumperRadius = configRef.current.doubleRingEnabled ? 13 : 16;
      for (let i = 0; i < bumperCount; i++) {
        const baseAngle = (i * Math.PI * 2) / bumperCount;
        const theta = initialBumperOrbitAngle + baseAngle;
        const bx = RING_CENTER_X + orbitRadius * Math.cos(theta);
        const by = RING_CENTER_Y + orbitRadius * Math.sin(theta);
        const body = Matter.Bodies.circle(bx, by, bumperRadius, {
          isStatic: true,
          restitution: 1.32,
          friction: 0,
          frictionStatic: 0,
          slop: 0.005,
          label: 'pinball-bumper',
        });
        bumpers.push({
          body,
          baseAngle,
          orbitRadius,
          radius: bumperRadius,
          hitFlash: 0,
        });
      }
    }

    // Shuffle contestant spawn positions on every reset/build
    const activeContestants = shuffleArray(
      contestantsRef.current.slice(0, configRef.current.contestantCount)
    );
    const radius = getEffectiveBallRadius(configRef.current.ballRadius, activeContestants.length);
    const balls = new Map<number, BallEntry>();

    // Arrange contestants in a randomized Fermat / golden-angle spiral inside the ring
    const maxSpawnR = Math.max(20, RING_RADIUS - radius - 9);
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const spiralOffset = Math.random() * Math.PI * 2;
    const innerBlockedMin = innerRingRadius - radius - 4;
    const innerBlockedMax = innerRingRadius + INNER_WALL_THICKNESS + radius + 4;

    activeContestants.forEach((contestant, idx) => {
      const frac = activeContestants.length <= 1 ? 0 : (idx + 0.5) / activeContestants.length;
      let r = Math.sqrt(frac) * maxSpawnR;

      // Keep balls clear of the inner ring wall when Double Ring mode is enabled
      if (configRef.current.doubleRingEnabled && r > innerBlockedMin && r < innerBlockedMax) {
        r =
          idx % 2 === 0
            ? Math.max(8, innerBlockedMin - 4)
            : Math.min(maxSpawnR, innerBlockedMax + 4);
      }

      const angle = spiralOffset + idx * goldenAngle;
      let bx = RING_CENTER_X + r * Math.cos(angle);
      let by = RING_CENTER_Y + r * Math.sin(angle);

      // Push clear of pinball bumpers on spawn if overlapping
      for (const b of bumpers) {
        const dx = bx - b.body.position.x;
        const dy = by - b.body.position.y;
        const dist = Math.hypot(dx, dy) || 1;
        const minSep = b.radius + radius + 4;
        if (dist < minSep) {
          bx = b.body.position.x + (dx / dist) * minSep;
          by = b.body.position.y + (dy / dist) * minSep;
        }
      }

      const body = Matter.Bodies.circle(bx, by, radius, {
        restitution: configRef.current.restitution,
        friction: 0,
        frictionStatic: 0,
        frictionAir: 0.0001,
        density: 0.002,
        slop: 0.005,
        label: `ball-${contestant.id}`,
      });

      const initAngle = Math.random() * Math.PI * 2;
      const initSpeed = 5.4 + Math.random() * 4.4;
      Matter.Body.setVelocity(body, {
        x: Math.cos(initAngle) * initSpeed,
        y: Math.sin(initAngle) * initSpeed,
      });
      Matter.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.14);

      balls.set(body.id, {
        body,
        contestant,
        radius,
        pitchOffset: ((idx % 12) - 6) / 6,
        trail: [],
      });
    });

    Matter.Composite.add(engine.world, [
      ...walls.map((w) => w.body),
      ...innerWalls.map((w) => w.body),
      ...bumpers.map((b) => b.body),
      ...Array.from(balls.values()).map((b) => b.body),
    ]);

    const bumperMap = new Map(bumpers.map((b) => [b.body.id, b]));

    // Collision audio & energetic bounce impulses (both ball-ball, ball-wall, and pinball bumpers)
    Matter.Events.on(engine, 'collisionStart', (event) => {
      if (gameStateRef.current !== 'RUNNING') return;
      const rest = configRef.current.restitution;

      for (const pair of event.pairs) {
        const bodyA = pair.bodyA;
        const bodyB = pair.bodyB;

        if (!bodyA.isStatic && !bodyB.isStatic) {
          const relVx = bodyA.velocity.x - bodyB.velocity.x;
          const relVy = bodyA.velocity.y - bodyB.velocity.y;
          const relSpeed = Math.hypot(relVx, relVy);
          if (relSpeed > 1.6) {
            const entry = balls.get(bodyA.id) || balls.get(bodyB.id);
            soundEngine.playBounce(relSpeed, entry?.pitchOffset ?? 0);
          }

          const dx = bodyA.position.x - bodyB.position.x;
          const dy = bodyA.position.y - bodyB.position.y;
          const dist = Math.hypot(dx, dy) || 1;
          const nx = dx / dist;
          const ny = dy / dist;
          const push = Math.max(0.35, rest * 0.95);
          Matter.Body.setVelocity(bodyA, {
            x: bodyA.velocity.x + nx * push,
            y: bodyA.velocity.y + ny * push,
          });
          Matter.Body.setVelocity(bodyB, {
            x: bodyB.velocity.x - nx * push,
            y: bodyB.velocity.y - ny * push,
          });
        } else if (bodyA.isStatic !== bodyB.isStatic) {
          const ball = bodyA.isStatic ? bodyB : bodyA;
          const wall = bodyA.isStatic ? bodyA : bodyB;

          if (wall.label === 'pinball-bumper') {
            const bumper = bumperMap.get(wall.id);
            if (bumper) {
              bumper.hitFlash = 1;
            }
            const dx = ball.position.x - wall.position.x;
            const dy = ball.position.y - wall.position.y;
            const dist = Math.hypot(dx, dy) || 1;
            const nx = dx / dist;
            const ny = dy / dist;
            const kick = 7.4 + Math.random() * 1.4;
            const swirl = (Math.random() - 0.5) * 1.8;
            Matter.Body.setVelocity(ball, {
              x: nx * kick - ny * swirl,
              y: ny * kick + nx * swirl,
            });
            soundEngine.playBumperHit();
            if (simRef.current) {
              simRef.current.shakeIntensity = Math.max(simRef.current.shakeIntensity, 2.2);
              const theme = ARENA_THEMES[configRef.current.arenaTheme] ?? ARENA_THEMES.neon;
              for (let i = 0; i < 6; i++) {
                const a = Math.random() * Math.PI * 2;
                const spd = 2 + Math.random() * 3.5;
                simRef.current.particles.push({
                  x: wall.position.x + nx * (bumper?.radius ?? 14),
                  y: wall.position.y + ny * (bumper?.radius ?? 14),
                  vx: Math.cos(a) * spd,
                  vy: Math.sin(a) * spd,
                  radius: 1.8 + Math.random() * 2,
                  color: theme.bumperHex,
                  alpha: 1,
                  decay: 0.055,
                });
              }
            }
            continue;
          }

          const relVx = bodyA.velocity.x - bodyB.velocity.x;
          const relVy = bodyA.velocity.y - bodyB.velocity.y;
          const relSpeed = Math.hypot(relVx, relVy);
          if (relSpeed > 1.6) {
            const entry = balls.get(ball.id);
            soundEngine.playBounce(relSpeed, entry?.pitchOffset ?? 0);
          }

          const dx = RING_CENTER_X - ball.position.x;
          const dy = RING_CENTER_Y - ball.position.y;
          const dist = Math.hypot(dx, dy) || 1;
          const inwardX = dx / dist;
          const inwardY = dy / dist;
          const isOutsideInner =
            wall.label === 'inner-ring-wall' && dist > RING_RADIUS * INNER_RING_RATIO;
          const sign = isOutsideInner ? -1 : 1;
          const wallKick = Math.max(0.25, (rest - 0.55) * 3.1) * sign;
          const tangentKick = (Math.random() - 0.5) * 0.9;

          Matter.Body.setVelocity(ball, {
            x: ball.velocity.x + inwardX * wallKick - inwardY * tangentKick,
            y: ball.velocity.y + inwardY * wallKick + inwardX * tangentKick,
          });
        }
      }
    });

    simRef.current = {
      engine,
      balls,
      walls,
      innerWalls,
      bumpers,
      ringAngle: initialRingAngle,
      innerRingAngle: initialInnerRingAngle,
      bumperOrbitAngle: initialBumperOrbitAngle,
      currentRingRadius: RING_RADIUS,
      outerSegStep: segStep,
      innerSegStep: innerStep,
      particles: [],
      flashes: [],
      shockwaves: [],
      confetti: [],
      dust: simRef.current?.dust ?? createDust(),
      timeScale: 1,
      slowMoFinaleActive: false,
      ringPulse: 0,
      gapGlow: 0,
      shakeIntensity: 0,
      directionSign: 1,
      suddenDeathActive: false,
      suddenDeathBlend: 0,
      flipFlash: 0,
      lastFlipMs: 0,
      lastTensionBeatMs: -1000,
      tensionStep: 0,
      eliminationsSinceShockwave: 0,
      simElapsedMs: 0,
      totalInitial: activeContestants.length,
      winnerTriggered: false,
      ballRadius: radius,
      eliminationOrder: [],
      predictionTracked: null,
    };

    callbacksRef.current.onRemainingChange(activeContestants.length);

    return () => {
      Matter.Events.off(engine, 'collisionStart');
      Matter.World.clear(engine.world, false);
      Matter.Engine.clear(engine);
    };
    // Rebuild world on resetSignal, rosterKey, contestantCount, ballRadius, gapDegrees, doubleRingEnabled, or pinballBumpersEnabled change
  }, [
    resetSignal,
    rosterKey,
    config.contestantCount,
    config.ballRadius,
    config.gapDegrees,
    config.doubleRingEnabled,
    config.pinballBumpersEnabled,
  ]);

  // Toggle 9:16 video+audio recording when recordToggleSignal changes
  useEffect(() => {
    if (recordToggleSignal === 0) return;

    const active = recorderRef.current;
    if (active) {
      if (active.mediaRecorder.state !== 'inactive') {
        active.mediaRecorder.stop();
      }
      active.stream.getTracks().forEach((t) => t.stop());
      recorderRef.current = null;
      callbacksRef.current.onRecordingChange(false);
      return;
    }

    const captureCanvas = document.createElement('canvas');
    captureCanvas.width = 720;
    captureCanvas.height = 1280;
    const captureCtx = captureCanvas.getContext('2d');
    if (!captureCtx || typeof captureCanvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
      return;
    }

    const videoStream = captureCanvas.captureStream(60);
    const audioStream = soundEngine.getAudioStream();
    const tracks = [
      ...videoStream.getVideoTracks(),
      ...(audioStream ? audioStream.getAudioTracks() : []),
    ];
    const combinedStream = new MediaStream(tracks);

    const mimeCandidates = [
      'video/mp4;codecs=avc1,mp4a.40.2',
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm',
    ];
    const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) ?? '';

    const chunks: Blob[] = [];
    const mediaRecorder = mimeType
      ? new MediaRecorder(combinedStream, { mimeType, videoBitsPerSecond: 4_500_000 })
      : new MediaRecorder(combinedStream, { videoBitsPerSecond: 4_500_000 });

    mediaRecorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) {
        chunks.push(e.data);
      }
    };

    mediaRecorder.onstop = () => {
      const actualMime = mediaRecorder.mimeType || mimeType || 'video/webm';
      const blob = new Blob(chunks, { type: actualMime });
      const ext = actualMime.includes('mp4') ? 'mp4' : 'webm';
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `battaglia-anello-9x16.${ext}`;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 5000);
    };

    mediaRecorder.start(250);
    recorderRef.current = {
      mediaRecorder,
      captureCanvas,
      captureCtx,
      stream: combinedStream,
    };
    callbacksRef.current.onRecordingChange(true);
  }, [recordToggleSignal]);

  // Clean up recorder on unmount
  useEffect(() => {
    return () => {
      const active = recorderRef.current;
      if (active) {
        if (active.mediaRecorder.state !== 'inactive') {
          active.mediaRecorder.stop();
        }
        active.stream.getTracks().forEach((t) => t.stop());
        recorderRef.current = null;
      }
    };
  }, []);

  // Refresh contestant badge canvases in-place after async official logo hydration
  useEffect(() => {
    const sim = simRef.current;
    if (!sim) return;
    const byId = new Map(contestants.map((c) => [c.id, c]));
    sim.balls.forEach((entry) => {
      const updated = byId.get(entry.contestant.id);
      if (updated) {
        entry.contestant = updated;
      }
    });
  }, [contestants]);

  // Live-update physics properties (gravity & restitution) without resetting the arena
  useEffect(() => {
    const sim = simRef.current;
    if (!sim) return;
    sim.engine.gravity.y = config.gravity;
    sim.balls.forEach(({ body }) => {
      body.restitution = config.restitution;
    });
    sim.walls.forEach(({ body }) => {
      body.restitution = config.restitution;
    });
    sim.innerWalls.forEach(({ body }) => {
      body.restitution = config.restitution;
    });
  }, [config.gravity, config.restitution]);

  // Reset simulation timers when entering RUNNING from initial state
  useEffect(() => {
    if (gameState === 'RUNNING' && simRef.current) {
      if (simRef.current.balls.size === simRef.current.totalInitial) {
        simRef.current.simElapsedMs = 0;
        simRef.current.lastFlipMs = 0;
        simRef.current.lastTensionBeatMs = -1000;
      }
    }
  }, [gameState]);

  // Main 60 FPS fixed-timestep physics & Retina canvas render loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    let accumulator = 0;
    const FIXED_STEP_MS = 1000 / 60;

    const spawnEliminationFX = (
      x: number,
      y: number,
      contestant: RenderedContestant,
      sim: NonNullable<typeof simRef.current>
    ) => {
      const colors = [contestant.primaryColor, contestant.secondaryColor, '#22D3EE', '#FACC15'];
      for (let i = 0; i < 20; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.6 + Math.random() * 5.2;
        sim.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: 2 + Math.random() * 3.5,
          color: colors[i % colors.length],
          alpha: 1,
          decay: 0.022 + Math.random() * 0.02,
        });
      }

      // Ring exit flash at intersection point
      const angleToExit = Math.atan2(y - RING_CENTER_Y, x - RING_CENTER_X);
      sim.flashes.push({
        x: RING_CENTER_X + sim.currentRingRadius * Math.cos(angleToExit),
        y: RING_CENTER_Y + sim.currentRingRadius * Math.sin(angleToExit),
        radius: 6,
        maxRadius: 46,
        alpha: 0.95,
        color: '#22D3EE',
      });
      sim.ringPulse = 1;
    };

    const spawnConfettiBurst = (sim: NonNullable<typeof simRef.current>) => {
      const colors = ['#FACC15', '#22D3EE', '#F43F5E', '#34D399', '#A855F7', '#FFFFFF'];
      for (let i = 0; i < 110; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.3;
        const speed = 4 + Math.random() * 9.5;
        sim.confetti.push({
          x: RING_CENTER_X + (Math.random() - 0.5) * 90,
          y: RING_CENTER_Y - 30 + (Math.random() - 0.5) * 60,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2,
          w: 6 + Math.random() * 6,
          h: 4 + Math.random() * 5,
          color: colors[i % colors.length],
          angle: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.25,
          alpha: 1,
        });
      }
    };

    const stepPhysics = (sim: NonNullable<typeof simRef.current>, nowMs: number) => {
      const state = gameStateRef.current;
      const cfg = configRef.current;

      // Smooth slow-motion transition on WINNER or dramatic 1v1 Match Point
      let slowMoDanger = false;
      if (state === 'RUNNING' && cfg.slowMoFinaleEnabled && sim.balls.size === 2) {
        const gapRad = (cfg.gapDegrees * Math.PI) / 180;
        sim.balls.forEach(({ body }) => {
          const dx = body.position.x - RING_CENTER_X;
          const dy = body.position.y - RING_CENTER_Y;
          const dist = Math.hypot(dx, dy);
          if (dist > sim.currentRingRadius * 0.72) {
            const ballAngle = Math.atan2(dy, dx);
            const rawDiff = Math.atan2(
              Math.sin(ballAngle - sim.ringAngle),
              Math.cos(ballAngle - sim.ringAngle)
            );
            if (Math.abs(rawDiff) <= gapRad * 0.85) {
              slowMoDanger = true;
            }
          }
        });
      }
      sim.slowMoFinaleActive = slowMoDanger;

      if (state === 'WINNER' || state === 'ROUND_END') {
        sim.timeScale += (0.24 - sim.timeScale) * 0.08;
      } else if (slowMoDanger) {
        sim.timeScale += (0.34 - sim.timeScale) * 0.24;
      } else {
        sim.timeScale += (1 - sim.timeScale) * 0.2;
      }

      // Sudden Death progressive speed & direction reversal when few clubs remain
      const targetSurvivors = tournamentInfoRef.current?.targetSurvivors ?? 1;
      const suddenThreshold = Math.min(15, Math.max(4, Math.floor(sim.totalInitial * 0.45)));
      const inSuddenDeath =
        state === 'RUNNING' &&
        cfg.suddenDeathEnabled &&
        sim.balls.size <= suddenThreshold &&
        sim.balls.size > targetSurvivors;

      if (inSuddenDeath) {
        if (!sim.suddenDeathActive) {
          sim.suddenDeathActive = true;
          sim.lastFlipMs = sim.simElapsedMs;
          sim.flipFlash = 1;
          sim.ringPulse = 1;
          callbacksRef.current.triggerBanner(
            'SUDDEN DEATH!',
            'amber',
            'Velocità e inversioni attive'
          );
        } else if (sim.simElapsedMs - sim.lastFlipMs >= 8500) {
          sim.directionSign *= -1;
          sim.lastFlipMs = sim.simElapsedMs;
          sim.flipFlash = 1;
          sim.ringPulse = 1;
          sim.shakeIntensity = Math.max(sim.shakeIntensity, 4);
          soundEngine.playDirectionFlip();
        }
        sim.suddenDeathBlend = Math.min(1, sim.suddenDeathBlend + 0.04);
      } else {
        sim.suddenDeathBlend = Math.max(0, sim.suddenDeathBlend - 0.04);
        if (!cfg.suddenDeathEnabled) {
          sim.suddenDeathActive = false;
          sim.directionSign = 1;
        }
      }

      // Final 2 heartbeat tension audio (synced to simulated time)
      if (state === 'RUNNING' && sim.balls.size === 2) {
        if (sim.simElapsedMs - sim.lastTensionBeatMs >= 680) {
          sim.lastTensionBeatMs = sim.simElapsedMs;
          soundEngine.playTensionBeat(sim.tensionStep++);
        }
      }

      let effectiveRingSpeed = cfg.ringSpeed;
      if (cfg.suddenDeathEnabled && sim.suddenDeathActive) {
        const ratio = Math.max(
          0,
          (suddenThreshold - sim.balls.size) / Math.max(1, suddenThreshold - 2)
        );
        const speedMult = 1 + Math.min(1, ratio) * 0.85;
        effectiveRingSpeed = cfg.ringSpeed * speedMult * sim.directionSign;
      }

      if (state === 'RUNNING' || state === 'WINNER' || state === 'ROUND_END') {
        // Progressive shrinking ring if enabled
        if (state === 'RUNNING' && cfg.shrinkingRingEnabled) {
          const minRadius = Math.max(138, sim.ballRadius * 4.2);
          const shrinkRate = sim.balls.size <= 15 ? 0.032 : 0.022;
          sim.currentRingRadius = Math.max(minRadius, sim.currentRingRadius - shrinkRate);
        }

        if (state === 'RUNNING') {
          sim.simElapsedMs += FIXED_STEP_MS * sim.timeScale;
        }

        const subDt = (FIXED_STEP_MS * sim.timeScale) / SUB_STEPS;
        const rMid = sim.currentRingRadius + WALL_THICKNESS / 2;
        const innerRadius = sim.currentRingRadius * INNER_RING_RATIO;
        const innerRMid = innerRadius + INNER_WALL_THICKNESS / 2;

        // Rescale ring wall segments proportionally when shrinking so the physical gap matches the visual gap
        if (sim.walls.length > 0) {
          const targetOuterWidth = sim.outerSegStep * rMid + 5;
          if (Math.abs(targetOuterWidth - sim.walls[0].currentWidth) > 0.5) {
            for (let i = 0; i < sim.walls.length; i++) {
              const wall = sim.walls[i];
              const widthRatio = targetOuterWidth / wall.currentWidth;
              Matter.Body.setAngle(wall.body, 0);
              Matter.Body.scale(wall.body, widthRatio, 1);
              wall.currentWidth = targetOuterWidth;
            }
          }
        }
        if (sim.innerWalls.length > 0 && sim.innerSegStep > 0) {
          const targetInnerWidth = sim.innerSegStep * innerRMid + 4;
          if (Math.abs(targetInnerWidth - sim.innerWalls[0].currentWidth) > 0.5) {
            for (let i = 0; i < sim.innerWalls.length; i++) {
              const wall = sim.innerWalls[i];
              const widthRatio = targetInnerWidth / wall.currentWidth;
              Matter.Body.setAngle(wall.body, 0);
              Matter.Body.scale(wall.body, widthRatio, 1);
              wall.currentWidth = targetInnerWidth;
            }
          }
        }

        for (let s = 0; s < SUB_STEPS; s++) {
          const dAngle = effectiveRingSpeed * (subDt / 1000);
          sim.ringAngle += dAngle;

          // Update kinematic outer C-ring segments
          for (let i = 0; i < sim.walls.length; i++) {
            const wall = sim.walls[i];
            const theta = sim.ringAngle + wall.baseAngle;
            const nx = RING_CENTER_X + rMid * Math.cos(theta);
            const ny = RING_CENTER_Y + rMid * Math.sin(theta);

            // Tangential displacement per Matter sub-step for accurate friction/spin transfer
            const stepDx = -Math.sin(theta) * rMid * dAngle;
            const stepDy = Math.cos(theta) * rMid * dAngle;

            Matter.Body.setPosition(wall.body, { x: nx, y: ny });
            Matter.Body.setAngle(wall.body, theta + Math.PI / 2);
            Matter.Body.setVelocity(wall.body, { x: stepDx, y: stepDy });
          }

          // Update optional inner rotating C-ring segments (opposite direction)
          if (sim.innerWalls.length > 0) {
            const dInnerAngle = -effectiveRingSpeed * 1.15 * (subDt / 1000);
            sim.innerRingAngle += dInnerAngle;
            for (let i = 0; i < sim.innerWalls.length; i++) {
              const wall = sim.innerWalls[i];
              const theta = sim.innerRingAngle + wall.baseAngle;
              const nx = RING_CENTER_X + innerRMid * Math.cos(theta);
              const ny = RING_CENTER_Y + innerRMid * Math.sin(theta);
              const stepDx = -Math.sin(theta) * innerRMid * dInnerAngle;
              const stepDy = Math.cos(theta) * innerRMid * dInnerAngle;

              Matter.Body.setPosition(wall.body, { x: nx, y: ny });
              Matter.Body.setAngle(wall.body, theta + Math.PI / 2);
              Matter.Body.setVelocity(wall.body, { x: stepDx, y: stepDy });
            }
          }

          // Gently orbit optional Pinball Bumpers around center
          if (sim.bumpers.length > 0) {
            const dBumper = 0.62 * (subDt / 1000);
            sim.bumperOrbitAngle += dBumper;
            const radiusScale = Math.min(1, sim.currentRingRadius / RING_RADIUS);
            for (let i = 0; i < sim.bumpers.length; i++) {
              const bumper = sim.bumpers[i];
              const theta = sim.bumperOrbitAngle + bumper.baseAngle;
              const orbitR = bumper.orbitRadius * radiusScale;
              Matter.Body.setPosition(bumper.body, {
                x: RING_CENTER_X + orbitR * Math.cos(theta),
                y: RING_CENTER_Y + orbitR * Math.sin(theta),
              });
            }
          }

          Matter.Engine.update(sim.engine, subDt);

          // Speed cap inside sub-step
          sim.balls.forEach(({ body }) => {
            const vx = body.velocity.x;
            const vy = body.velocity.y;
            const spd = Math.hypot(vx, vy);
            if (spd > 25) {
              const factor = 25 / spd;
              Matter.Body.setVelocity(body, { x: vx * factor, y: vy * factor });
            }
          });
        }

        // Active inter-ball pushing & minimum kinetic energy so no club ever stays still
        if (state === 'RUNNING') {
          const entries = Array.from(sim.balls.values());
          const n = entries.length;

          // Pairwise active jostling when balls touch or crowd together
          for (let i = 0; i < n; i++) {
            const a = entries[i];
            const ax = a.body.position.x;
            const ay = a.body.position.y;
            const ra = a.radius;

            for (let j = i + 1; j < n; j++) {
              const b = entries[j];
              const dx = ax - b.body.position.x;
              const dy = ay - b.body.position.y;
              const contactDist = (ra + b.radius) * 1.15;
              const distSq = dx * dx + dy * dy;

              if (distSq < contactDist * contactDist) {
                const dist = Math.sqrt(distSq) || 0.01;
                const nx = dx / dist;
                const ny = dy / dist;
                const push = 0.3;
                const swirl = 0.09;

                Matter.Body.setVelocity(a.body, {
                  x: a.body.velocity.x + nx * push - ny * swirl,
                  y: a.body.velocity.y + ny * push + nx * swirl,
                });
                Matter.Body.setVelocity(b.body, {
                  x: b.body.velocity.x - nx * push + ny * swirl,
                  y: b.body.velocity.y - ny * push - nx * swirl,
                });
              }
            }
          }

          // Minimum kinetic speed floor & anti-bottom-settling bounce
          const MIN_SPEED = 5.2;
          for (let i = 0; i < n; i++) {
            const { body } = entries[i];
            let vx = body.velocity.x;
            let vy = body.velocity.y;
            const spd = Math.hypot(vx, vy);

            if (spd < MIN_SPEED) {
              if (spd < 0.2) {
                const angle = Math.random() * Math.PI * 2;
                vx = Math.cos(angle) * MIN_SPEED;
                vy = Math.sin(angle) * MIN_SPEED;
              } else {
                const boost = (MIN_SPEED - spd) * 0.45;
                const dirX = vx / spd;
                const dirY = vy / spd;
                const jitter = (Math.random() - 0.5) * 0.55;
                vx += dirX * boost - dirY * jitter;
                vy += dirY * boost + dirX * jitter;
              }

              // Extra upward bounce lift if lingering near the bottom rim
              if (body.position.y > RING_CENTER_Y + sim.currentRingRadius * 0.42) {
                vy -= 1.35;
              }

              Matter.Body.setVelocity(body, { x: vx, y: vy });
            }
          }
          // Record motion trails for high-speed balls
          sim.balls.forEach((entry) => {
            entry.trail.push({ x: entry.body.position.x, y: entry.body.position.y });
            if (entry.trail.length > 7) {
              entry.trail.shift();
            }
          });
        }

        // Check eliminations
        if (state === 'RUNNING') {
          const toRemove: BallEntry[] = [];
          sim.balls.forEach((entry) => {
            const dx = entry.body.position.x - RING_CENTER_X;
            const dy = entry.body.position.y - RING_CENTER_Y;
            const dist = Math.hypot(dx, dy);
            if (dist > sim.currentRingRadius + entry.radius * 1.25) {
              toRemove.push(entry);
            }
          });

          const shockwaveInterval = sim.totalInitial <= 35 ? 8 : 15;

          for (const entry of toRemove) {
            // Protect minimum target survivors (1 in normal/final, N in group stage)
            if (sim.balls.size <= targetSurvivors && sim.totalInitial > targetSurvivors && !sim.winnerTriggered) {
              Matter.Body.setPosition(entry.body, { x: RING_CENTER_X, y: RING_CENTER_Y });
              Matter.Body.setVelocity(entry.body, { x: 0, y: 0 });
              break;
            }

            sim.balls.delete(entry.body.id);
            Matter.Composite.remove(sim.engine.world, entry.body);
            spawnEliminationFX(entry.body.position.x, entry.body.position.y, entry.contestant, sim);
            sim.gapGlow = 1;
            soundEngine.playElimination();

            const remaining = sim.balls.size;
            const elapsedSec = Math.max(1, Math.round(sim.simElapsedMs / 1000));
            sim.eliminationOrder.push({
              contestant: entry.contestant,
              timeSec: elapsedSec,
            });
            if (cfg.predictionId && entry.contestant.id === cfg.predictionId) {
              sim.predictionTracked = {
                contestant: entry.contestant,
                rank: remaining + 1,
                timeSec: elapsedSec,
              };
            }
            sim.eliminationsSinceShockwave += 1;

            if (remaining <= 5) {
              sim.shakeIntensity = Math.max(sim.shakeIntensity, remaining <= 2 ? 9.5 : 5.5);
            }

            // Dynamic milestone banners
            if (targetSurvivors === 1) {
              if (remaining === 10 && sim.totalInitial >= 16) {
                callbacksRef.current.triggerBanner('TOP 10!', 'cyan', 'Restano 10 contendenti');
              } else if (remaining === 2 && sim.totalInitial >= 4) {
                const pair = Array.from(sim.balls.values());
                if (pair.length === 2) {
                  callbacksRef.current.triggerBanner(
                    'FINALE 1v1',
                    'rose',
                    `${pair[0].contestant.name} vs ${pair[1].contestant.name}`
                  );
                }
              }
            }

            // Periodic Shockwave burst from center
            if (
              cfg.shockwaveEnabled &&
              remaining > targetSurvivors &&
              sim.eliminationsSinceShockwave >= shockwaveInterval
            ) {
              sim.eliminationsSinceShockwave = 0;
              sim.shockwaves.push({
                radius: 16,
                maxRadius: sim.currentRingRadius + 24,
                alpha: 0.95,
              });
              sim.shakeIntensity = Math.max(sim.shakeIntensity, 6.2);
              soundEngine.playShockwave();

              sim.balls.forEach(({ body }) => {
                const dx = body.position.x - RING_CENTER_X;
                const dy = body.position.y - RING_CENTER_Y;
                const d = Math.hypot(dx, dy) || 1;
                const nx = dx / d;
                const ny = dy / d;
                const impulse = 5.4;
                const swirl = (Math.random() - 0.5) * 2.2;
                Matter.Body.setVelocity(body, {
                  x: body.velocity.x + nx * impulse - ny * swirl,
                  y: body.velocity.y + ny * impulse + nx * swirl,
                });
              });
            }

            callbacksRef.current.onRemainingChange(remaining);
            callbacksRef.current.onElimination({
              id: `${entry.contestant.id}-${nowMs}`,
              contestant: entry.contestant,
              remaining,
              timestamp: Date.now(),
            });

            // Group stage completion (top N survive)
            if (targetSurvivors > 1 && remaining <= targetSurvivors && !sim.winnerTriggered) {
              sim.winnerTriggered = true;
              spawnConfettiBurst(sim);
              soundEngine.playVictoryFanfare();
              const survivors = Array.from(sim.balls.values()).map((b) => b.contestant);
              callbacksRef.current.onGroupComplete(survivors);
              break;
            }

            if (targetSurvivors === 1 && remaining === 1 && sim.totalInitial >= 2 && !sim.winnerTriggered) {
              sim.winnerTriggered = true;
              const survivor = Array.from(sim.balls.values())[0];
              spawnConfettiBurst(sim);
              soundEngine.playVictoryFanfare();
              const durationSeconds = elapsedSec;

              const podium: PodiumEntry[] = [
                { rank: 1, contestant: survivor.contestant, timeSec: durationSeconds },
              ];
              const second = sim.eliminationOrder[sim.eliminationOrder.length - 1];
              const third = sim.eliminationOrder[sim.eliminationOrder.length - 2];
              if (second) {
                podium.push({ rank: 2, contestant: second.contestant, timeSec: second.timeSec });
              }
              if (third) {
                podium.push({ rank: 3, contestant: third.contestant, timeSec: third.timeSec });
              }

              const fullRanking: RankingEntry[] = [
                { rank: 1, contestant: survivor.contestant, timeSec: durationSeconds },
                ...[...sim.eliminationOrder].reverse().map((item, idx) => ({
                  rank: idx + 2,
                  contestant: item.contestant,
                  timeSec: item.timeSec,
                })),
              ];

              let predictionResult: PredictionResult | null = null;
              if (cfg.predictionId) {
                if (survivor.contestant.id === cfg.predictionId) {
                  predictionResult = {
                    contestant: survivor.contestant,
                    rank: 1,
                    total: sim.totalInitial,
                    timeSec: durationSeconds,
                    isCorrect: true,
                  };
                } else if (sim.predictionTracked) {
                  predictionResult = {
                    contestant: sim.predictionTracked.contestant,
                    rank: sim.predictionTracked.rank,
                    total: sim.totalInitial,
                    timeSec: sim.predictionTracked.timeSec,
                    isCorrect: false,
                  };
                }
              }

              callbacksRef.current.onWinner({
                contestant: survivor.contestant,
                totalContestants: sim.totalInitial,
                durationSeconds,
                podium,
                fullRanking,
                predictionResult,
              });
              break;
            }
          }
        }
      } else if (state === 'IDLE' || state === 'COUNTDOWN') {
        // Gentle idle ring rotation so stage feels alive before balls drop
        const dAngle = cfg.ringSpeed * 0.45 * (FIXED_STEP_MS / 1000);
        sim.ringAngle += dAngle;
        const rMid = sim.currentRingRadius + WALL_THICKNESS / 2;
        for (let i = 0; i < sim.walls.length; i++) {
          const wall = sim.walls[i];
          const theta = sim.ringAngle + wall.baseAngle;
          Matter.Body.setPosition(wall.body, {
            x: RING_CENTER_X + rMid * Math.cos(theta),
            y: RING_CENTER_Y + rMid * Math.sin(theta),
          });
          Matter.Body.setAngle(wall.body, theta + Math.PI / 2);
        }
        if (sim.innerWalls.length > 0) {
          sim.innerRingAngle -= dAngle * 1.15;
          const innerRMid = sim.currentRingRadius * INNER_RING_RATIO + INNER_WALL_THICKNESS / 2;
          for (let i = 0; i < sim.innerWalls.length; i++) {
            const wall = sim.innerWalls[i];
            const theta = sim.innerRingAngle + wall.baseAngle;
            Matter.Body.setPosition(wall.body, {
              x: RING_CENTER_X + innerRMid * Math.cos(theta),
              y: RING_CENTER_Y + innerRMid * Math.sin(theta),
            });
            Matter.Body.setAngle(wall.body, theta + Math.PI / 2);
          }
        }
        if (sim.bumpers.length > 0) {
          sim.bumperOrbitAngle += 0.35 * (FIXED_STEP_MS / 1000);
          for (let i = 0; i < sim.bumpers.length; i++) {
            const bumper = sim.bumpers[i];
            const theta = sim.bumperOrbitAngle + bumper.baseAngle;
            Matter.Body.setPosition(bumper.body, {
              x: RING_CENTER_X + bumper.orbitRadius * Math.cos(theta),
              y: RING_CENTER_Y + bumper.orbitRadius * Math.sin(theta),
            });
          }
        }
      }

      // Update visual particles, flashes, shockwaves, bumpers, dust, gap glow, screen shake & confetti
      sim.ringPulse = Math.max(0, sim.ringPulse - 0.05);
      sim.gapGlow = Math.max(0, sim.gapGlow - 0.055);
      sim.flipFlash = Math.max(0, sim.flipFlash - 0.04);
      sim.shakeIntensity = sim.shakeIntensity > 0.2 ? sim.shakeIntensity * 0.86 : 0;
      for (const b of sim.bumpers) {
        b.hitFlash = Math.max(0, b.hitFlash - 0.08);
      }

      for (let i = sim.shockwaves.length - 1; i >= 0; i--) {
        const sw = sim.shockwaves[i];
        sw.radius += (sw.maxRadius - sw.radius) * 0.14 + 4.5;
        sw.alpha -= 0.036;
        if (sw.alpha <= 0 || sw.radius >= sw.maxRadius) {
          sim.shockwaves.splice(i, 1);
        }
      }

      for (const d of sim.dust) {
        d.x += d.vx;
        d.y += d.vy;
        if (d.y < -4) d.y = STAGE_HEIGHT + 4;
        if (d.x < -4) d.x = STAGE_WIDTH + 4;
        if (d.x > STAGE_WIDTH + 4) d.x = -4;
      }

      for (let i = sim.particles.length - 1; i >= 0; i--) {
        const p = sim.particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.96;
        p.vy *= 0.96;
        p.alpha -= p.decay;
        if (p.alpha <= 0) sim.particles.splice(i, 1);
      }

      for (let i = sim.flashes.length - 1; i >= 0; i--) {
        const f = sim.flashes[i];
        f.radius += (f.maxRadius - f.radius) * 0.16;
        f.alpha -= 0.055;
        if (f.alpha <= 0) sim.flashes.splice(i, 1);
      }

      for (let i = sim.confetti.length - 1; i >= 0; i--) {
        const c = sim.confetti[i];
        c.x += c.vx;
        c.y += c.vy;
        c.vy += 0.16;
        c.vx *= 0.99;
        c.angle += c.spin;
        if (c.y > STAGE_HEIGHT + 30) {
          c.alpha -= 0.05;
        }
        if (c.alpha <= 0) sim.confetti.splice(i, 1);
      }
    };

    const drawFrame = (sim: NonNullable<typeof simRef.current>) => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;

      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const targetW = Math.round(rect.width * dpr);
      const targetH = Math.round(rect.height * dpr);

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const scaleX = targetW / STAGE_WIDTH;
      const scaleY = targetH / STAGE_HEIGHT;
      const uniformScale = Math.min(scaleX, scaleY);
      const offsetX = (targetW - STAGE_WIDTH * uniformScale) / 2;
      const offsetY = (targetH - STAGE_HEIGHT * uniformScale) / 2;
      ctx.setTransform(uniformScale, 0, 0, uniformScale, offsetX, offsetY);

      const shakeX =
        sim.shakeIntensity > 0 ? (Math.random() - 0.5) * 2 * sim.shakeIntensity : 0;
      const shakeY =
        sim.shakeIntensity > 0 ? (Math.random() - 0.5) * 2 * sim.shakeIntensity : 0;

      const theme = ARENA_THEMES[configRef.current.arenaTheme] ?? ARENA_THEMES.neon;

      // 1. Deep themed space radial background
      const bgGrad = ctx.createRadialGradient(
        RING_CENTER_X,
        RING_CENTER_Y - 60,
        40,
        RING_CENTER_X,
        RING_CENTER_Y,
        STAGE_HEIGHT * 0.72
      );
      bgGrad.addColorStop(0, theme.bgCenter);
      bgGrad.addColorStop(0.55, theme.bgMid);
      bgGrad.addColorStop(1, theme.bgEdge);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);

      ctx.save();
      if (shakeX !== 0 || shakeY !== 0) {
        ctx.translate(shakeX, shakeY);
      }

      // 2. Subtle floating space dust
      for (const d of sim.dust) {
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${theme.dustRgb}, ${d.alpha})`;
        ctx.fill();
      }

      // 3. Subtle arena orbital guide rings
      ctx.save();
      ctx.strokeStyle =
        sim.suddenDeathBlend > 0.1
          ? `rgba(250, 204, 21, ${0.06 + sim.suddenDeathBlend * 0.05})`
          : theme.orbitalRgba;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(RING_CENTER_X, RING_CENTER_Y, sim.currentRingRadius * 0.5, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = theme.orbitalRgba;
      ctx.beginPath();
      ctx.arc(RING_CENTER_X, RING_CENTER_Y, sim.currentRingRadius * 0.82, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // 3b. Center Shockwaves
      for (const sw of sim.shockwaves) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(RING_CENTER_X, RING_CENTER_Y, sw.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(250, 204, 21, ${sw.alpha})`;
        ctx.lineWidth = 4.5;
        ctx.shadowColor = '#FACC15';
        ctx.shadowBlur = 16;
        ctx.stroke();
        ctx.restore();
      }

      // 3c. Optional Pinball Bumpers
      for (const bumper of sim.bumpers) {
        const bx = bumper.body.position.x;
        const by = bumper.body.position.y;
        const br = bumper.radius + bumper.hitFlash * 4.5;
        ctx.save();
        ctx.beginPath();
        ctx.arc(bx, by, br + 4, 0, Math.PI * 2);
        ctx.fillStyle =
          bumper.hitFlash > 0.1
            ? `rgba(250, 204, 21, ${0.25 + bumper.hitFlash * 0.4})`
            : 'rgba(255, 255, 255, 0.08)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fillStyle = '#0B1120';
        ctx.fill();
        ctx.lineWidth = 3.2;
        ctx.strokeStyle = bumper.hitFlash > 0.2 ? '#FACC15' : theme.bumperHex;
        ctx.shadowColor = bumper.hitFlash > 0.2 ? '#FACC15' : theme.bumperHex;
        ctx.shadowBlur = 14 + bumper.hitFlash * 12;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(bx, by, br * 0.42, 0, Math.PI * 2);
        ctx.fillStyle = bumper.hitFlash > 0.2 ? '#FEF08A' : theme.bumperHex;
        ctx.fill();
        ctx.restore();
      }

      // 4. Exit flashes behind ring
      for (const f of sim.flashes) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${theme.ringRgb[0]}, ${theme.ringRgb[1]}, ${theme.ringRgb[2]}, ${f.alpha})`;
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
      }

      // 5. Rotating Neon C-Ring (shifts from theme color to Sudden Death color)
      const gapRad = (configRef.current.gapDegrees * Math.PI) / 180;
      const startAngle = sim.ringAngle + gapRad / 2;
      const endAngle = sim.ringAngle + Math.PI * 2 - gapRad / 2;
      const visualRadius = sim.currentRingRadius + 4.5;

      const sd = sim.suddenDeathBlend;
      const coreR = lerpChannel(theme.ringRgb[0], theme.sdRingRgb[0], sd);
      const coreG = lerpChannel(theme.ringRgb[1], theme.sdRingRgb[1], sd);
      const coreB = lerpChannel(theme.ringRgb[2], theme.sdRingRgb[2], sd);
      const glowColor = `rgb(${coreR}, ${coreG}, ${coreB})`;

      ctx.save();
      ctx.lineCap = 'round';

      // Outer neon glow
      ctx.shadowColor = glowColor;
      ctx.shadowBlur = 22 + sim.ringPulse * 14 + sim.flipFlash * 16;
      ctx.strokeStyle = `rgba(${coreR}, ${coreG}, ${coreB}, ${0.42 + sim.ringPulse * 0.25})`;
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.arc(RING_CENTER_X, RING_CENTER_Y, visualRadius, startAngle, endAngle);
      ctx.stroke();

      // Core bright arc
      ctx.shadowBlur = 10;
      ctx.strokeStyle = glowColor;
      ctx.lineWidth = 7.5;
      ctx.beginPath();
      ctx.arc(RING_CENTER_X, RING_CENTER_Y, visualRadius, startAngle, endAngle);
      ctx.stroke();

      // Crisp specular highlight center
      ctx.shadowBlur = 0;
      ctx.strokeStyle = sim.flipFlash > 0.2 ? '#FEF08A' : theme.specularHex;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(RING_CENTER_X, RING_CENTER_Y, visualRadius, startAngle, endAngle);
      ctx.stroke();

      // Gap opening flare on elimination
      if (sim.gapGlow > 0.02) {
        const gapMidAngle = sim.ringAngle;
        const gx = RING_CENTER_X + visualRadius * Math.cos(gapMidAngle);
        const gy = RING_CENTER_Y + visualRadius * Math.sin(gapMidAngle);
        const flareGrad = ctx.createRadialGradient(gx, gy, 2, gx, gy, 54);
        flareGrad.addColorStop(0, `rgba(250, 204, 21, ${sim.gapGlow * 0.65})`);
        flareGrad.addColorStop(0.5, `rgba(${coreR}, ${coreG}, ${coreB}, ${sim.gapGlow * 0.4})`);
        flareGrad.addColorStop(1, `rgba(${coreR}, ${coreG}, ${coreB}, 0)`);
        ctx.fillStyle = flareGrad;
        ctx.beginPath();
        ctx.arc(gx, gy, 54, 0, Math.PI * 2);
        ctx.fill();
      }

      // Gap edge end-cap highlights
      [startAngle, endAngle].forEach((a) => {
        const ex = RING_CENTER_X + visualRadius * Math.cos(a);
        const ey = RING_CENTER_Y + visualRadius * Math.sin(a);
        ctx.beginPath();
        ctx.arc(ex, ey, 5.2 + sim.gapGlow * 2.4, 0, Math.PI * 2);
        ctx.fillStyle = sim.gapGlow > 0.25 ? '#FEF08A' : theme.specularHex;
        ctx.shadowColor = glowColor;
        ctx.shadowBlur = 12 + sim.gapGlow * 14;
        ctx.fill();
      });

      // 5b. Optional Double Inner C-Ring
      if (sim.innerWalls.length > 0) {
        const innerGapRad = Math.min(
          Math.PI * 0.78,
          Math.max(gapRad * 1.4, (64 * Math.PI) / 180)
        );
        const iStart = sim.innerRingAngle + innerGapRad / 2;
        const iEnd = sim.innerRingAngle + Math.PI * 2 - innerGapRad / 2;
        const iVisualRadius = sim.currentRingRadius * INNER_RING_RATIO + 4;

        ctx.shadowColor = theme.innerRingHex;
        ctx.shadowBlur = 16;
        ctx.strokeStyle = theme.innerRingHex;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.arc(RING_CENTER_X, RING_CENTER_Y, iVisualRadius, iStart, iEnd);
        ctx.stroke();

        ctx.globalAlpha = 1;
        ctx.shadowBlur = 8;
        ctx.strokeStyle = theme.innerRingHex;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(RING_CENTER_X, RING_CENTER_Y, iVisualRadius, iStart, iEnd);
        ctx.stroke();

        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(RING_CENTER_X, RING_CENTER_Y, iVisualRadius, iStart, iEnd);
        ctx.stroke();

        [iStart, iEnd].forEach((a) => {
          const ex = RING_CENTER_X + iVisualRadius * Math.cos(a);
          const ey = RING_CENTER_Y + iVisualRadius * Math.sin(a);
          ctx.beginPath();
          ctx.arc(ex, ey, 4, 0, Math.PI * 2);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();
        });
      }
      ctx.restore();

      const favoriteSet = new Set(configRef.current.favoriteIds);
      const predictionId = configRef.current.predictionId;
      const nowPulse = performance.now() * 0.006;

      // 6a. Motion Trails behind fast-moving balls (and favorites / prediction)
      sim.balls.forEach(({ body, contestant, radius, trail }) => {
        const spd = Math.hypot(body.velocity.x, body.velocity.y);
        const isFav = favoriteSet.has(contestant.id);
        const isPick = predictionId === contestant.id;
        if (trail.length < 2 || (spd < 6.2 && !isFav && !isPick && sim.balls.size > 15)) return;

        ctx.save();
        for (let i = 0; i < trail.length - 1; i++) {
          const tFrac = (i + 1) / trail.length;
          ctx.beginPath();
          ctx.arc(trail[i].x, trail[i].y, radius * (0.28 + tFrac * 0.38), 0, Math.PI * 2);
          ctx.globalAlpha = tFrac * (isFav || isPick ? 0.24 : 0.14);
          ctx.fillStyle = isPick ? '#34D399' : isFav ? '#FACC15' : contestant.primaryColor;
          ctx.fill();
        }
        ctx.restore();
      });

      // 6b. Contestant Balls, Favorite Aura & Prediction Marker
      sim.balls.forEach(({ body, contestant, radius }) => {
        const isFav = favoriteSet.has(contestant.id);
        const isPick = predictionId === contestant.id;

        if (isFav || isPick) {
          const pulse = 0.5 + 0.5 * Math.sin(nowPulse);
          ctx.save();
          ctx.translate(body.position.x, body.position.y);
          ctx.beginPath();
          ctx.arc(0, 0, radius + 4.5 + pulse * 2.5, 0, Math.PI * 2);
          ctx.strokeStyle = isPick
            ? `rgba(52, 211, 153, ${0.78 + pulse * 0.22})`
            : `rgba(250, 204, 21, ${0.72 + pulse * 0.28})`;
          ctx.lineWidth = 3.2;
          ctx.shadowColor = isPick ? '#34D399' : '#FACC15';
          ctx.shadowBlur = 16;
          ctx.stroke();
          ctx.restore();
        }

        ctx.save();
        ctx.translate(body.position.x, body.position.y);
        ctx.rotate(body.angle);
        ctx.drawImage(contestant.badgeCanvas, -radius, -radius, radius * 2, radius * 2);
        ctx.restore();

        if (isPick) {
          ctx.save();
          ctx.translate(body.position.x, body.position.y - radius - 9);
          ctx.fillStyle = '#10B981';
          ctx.strokeStyle = '#022C22';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(-14, -6, 28, 12, 6);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = '900 8px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('MIA', 0, 0.5);
          ctx.restore();
        } else if (isFav) {
          ctx.save();
          ctx.translate(body.position.x, body.position.y - radius - 7);
          drawGoldStar(ctx, 0, 0, 6.2, 2.8);
          ctx.fillStyle = '#FACC15';
          ctx.shadowColor = '#FACC15';
          ctx.shadowBlur = 8;
          ctx.fill();
          ctx.restore();
        }
      });

      // 6c. Dramatic Slow-Mo Finale subtle indicator on canvas
      if (sim.slowMoFinaleActive && gameStateRef.current === 'RUNNING') {
        ctx.save();
        ctx.font = '900 13px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(250, 204, 21, 0.9)';
        ctx.shadowColor = 'rgba(250, 204, 21, 0.6)';
        ctx.shadowBlur = 10;
        ctx.fillText('SLOW MOTION · MATCH POINT', RING_CENTER_X, RING_CENTER_Y + RING_RADIUS + 34);
        ctx.restore();
      }

      // 7. Elimination Particles
      for (const p of sim.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.restore();
      }

      // 8. Victory Confetti
      for (const c of sim.confetti) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, c.alpha);
        ctx.translate(c.x, c.y);
        ctx.rotate(c.angle);
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }

      ctx.restore();

      // Composite frame + HUD into 720x1280 recording canvas if recording is active
      const rec = recorderRef.current;
      if (rec) {
        const { captureCanvas, captureCtx } = rec;
        captureCtx.setTransform(1, 0, 0, 1, 0, 0);
        captureCtx.drawImage(canvas, 0, 0, captureCanvas.width, captureCanvas.height);
        captureCtx.setTransform(
          captureCanvas.width / STAGE_WIDTH,
          0,
          0,
          captureCanvas.height / STAGE_HEIGHT,
          0,
          0
        );
        drawRecordingHud(captureCtx, hudRef.current, STAGE_WIDTH, STAGE_HEIGHT);
      }
    };

    const loop = (now: number) => {
      const elapsed = Math.min(50, now - lastTime);
      lastTime = now;
      const speedMult =
        gameStateRef.current === 'RUNNING' ? configRef.current.simSpeedMultiplier : 1;
      accumulator += elapsed * speedMult;

      const sim = simRef.current;
      if (sim) {
        while (accumulator >= FIXED_STEP_MS) {
          stepPhysics(sim, now);
          accumulator -= FIXED_STEP_MS;
        }
        drawFrame(sim);
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const titlePrefix = config.titlePrefix.trim();
  const titleHighlight = config.titleHighlight.trim();
  const activeTheme = ARENA_THEMES[config.arenaTheme] ?? ARENA_THEMES.neon;

  return (
    <div
      ref={containerRef}
      className="relative overflow-hidden bg-[#070B19] [container-type:size] sm:rounded-[28px] sm:border sm:border-slate-800/90"
      style={{
        width: 'min(100cqw, calc(100cqh * 9 / 16))',
        height: 'min(100cqh, calc(100cqw * 16 / 9))',
        boxShadow: `0 0 80px rgba(${activeTheme.ringRgb[0]}, ${activeTheme.ringRgb[1]}, ${activeTheme.ringRgb[2]}, 0.16)`,
      }}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />

      {/* Top HUD Header */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-col items-center px-[4cqw] pt-[4.5cqw] text-center select-none">
        <h1
          className="font-display text-center text-[clamp(22px,7.6cqw,42px)] leading-[0.94] font-black tracking-tight uppercase drop-shadow-[0_4px_14px_rgba(0,0,0,0.75)]"
          style={{ textWrap: 'balance' }}
        >
          {titlePrefix && <span className="text-white">{titlePrefix} </span>}
          {titleHighlight && <span className="text-[#FACC15]">{titleHighlight}</span>}
        </h1>

        <div className="mt-[2cqw] flex flex-col items-center">
          <span
            className="text-[clamp(9px,2.3cqw,12px)] font-bold tracking-[0.22em] uppercase"
            style={{ color: activeTheme.counterHex }}
          >
            {config.counterLabel || 'SQUADRE RIMASTE'}
          </span>
          <span className="font-display text-[clamp(36px,12.2cqw,68px)] leading-none font-black tracking-tight text-white tabular-nums drop-shadow-[0_4px_18px_rgba(34,211,238,0.28)]">
            {remainingCount}
          </span>
          {tournamentInfo && (
            <span
              className={`mt-1.5 rounded-full border px-3 py-0.5 text-[clamp(9px,2.1cqw,11px)] font-extrabold tracking-wider uppercase backdrop-blur-md ${
                tournamentInfo.stage === 'FINAL'
                  ? 'border-amber-400/60 bg-amber-400/20 text-amber-200'
                  : 'border-cyan-400/50 bg-cyan-400/15 text-cyan-200'
              }`}
            >
              {tournamentInfo.roundLabel}
            </span>
          )}
        </div>
      </div>

      {/* Dynamic In-Game Milestone Banner (TOP 10, SUDDEN DEATH, FINALE 1v1) */}
      {activeBanner && gameState === 'RUNNING' && (
        <div className="pointer-events-none absolute inset-x-0 top-[23.5cqw] z-20 flex justify-center px-[5cqw] select-none">
          <div
            key={activeBanner.id}
            className={`animate-ticker-pop flex max-w-[90%] flex-col items-center rounded-2xl border px-4 py-2 text-center shadow-[0_10px_28px_rgba(0,0,0,0.5)] backdrop-blur-md ${
              activeBanner.accent === 'rose'
                ? 'border-rose-300/60 bg-rose-600/90 text-white'
                : activeBanner.accent === 'amber'
                  ? 'border-amber-300/60 bg-amber-500/90 text-slate-950'
                  : 'border-cyan-300/60 bg-cyan-600/90 text-white'
            }`}
          >
            <span className="font-display text-[clamp(16px,4.2cqw,22px)] leading-tight font-black tracking-wider uppercase">
              {activeBanner.label}
            </span>
            {activeBanner.sublabel && (
              <span className="mt-0.5 truncate text-[clamp(10px,2.4cqw,12px)] font-bold opacity-95">
                {activeBanner.sublabel}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Idle Start Overlay + Quick Preset & Prediction Pills */}
      {gameState === 'IDLE' && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 px-[5cqw] pt-[12cqw]">
          <button
            type="button"
            onClick={onStartFromIdle}
            className="pointer-events-auto group flex items-center gap-3 rounded-full border border-cyan-300/50 bg-slate-950/85 px-7 py-3.5 text-[clamp(13px,3.2cqw,16px)] font-bold tracking-wider text-white uppercase shadow-[0_8px_32px_rgba(0,0,0,0.5)] backdrop-blur-md transition-all duration-150 hover:scale-105 hover:border-cyan-300 hover:bg-cyan-500/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 active:scale-95"
          >
            <span className="inline-block h-0 w-0 border-y-[7px] border-l-[12px] border-y-transparent border-l-[#FACC15] transition-transform group-hover:translate-x-0.5" />
            {tournamentInfo ? `Avvia ${tournamentInfo.roundLabel.split('·')[0].trim()}` : 'Avvia Battaglia'}
          </button>

          {/* Scelta rapida Campionato e Pronostico */}
          <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setQuickModal('preset')}
              className="flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-950/80 px-3.5 py-1.5 text-[clamp(10px,2.4cqw,12px)] font-semibold text-slate-200 backdrop-blur-md transition hover:border-cyan-400/60 hover:text-white"
            >
              <Trophy className="h-3.5 w-3.5 text-cyan-400" />
              <span className="max-w-[130px] truncate">
                {config.presetPack === 'custom'
                  ? 'Loghi Custom'
                  : PRESET_META[config.presetPack].label}
              </span>
              <ChevronDown className="h-3 w-3 text-slate-400" />
            </button>

            <button
              type="button"
              onClick={() => setQuickModal('prediction')}
              className={`flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[clamp(10px,2.4cqw,12px)] font-semibold backdrop-blur-md transition ${
                predictedContestant
                  ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30'
                  : 'border-white/15 bg-slate-950/80 text-slate-200 hover:border-emerald-400/60 hover:text-emerald-200'
              }`}
            >
              <Target className="h-3.5 w-3.5 text-emerald-400" />
              <span className="max-w-[115px] truncate">
                {predictedContestant ? predictedContestant.name : 'Pronostico'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Quick Picker Modal (Preset o Pronostico A-Z) */}
      {gameState === 'IDLE' && quickModal && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/70 p-[5cqw] backdrop-blur-sm">
          <div className="flex max-h-[76%] w-full max-w-[340px] flex-col rounded-2xl border border-slate-700/80 bg-[#0B1120] p-3.5 shadow-2xl">
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="text-xs font-bold tracking-wider text-white uppercase">
                {quickModal === 'preset' ? 'Scegli Campionato' : 'Scegli Pronostico (A–Z)'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setQuickModal(null);
                  setQuickPredSearch('');
                }}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {quickModal === 'preset' ? (
              <div className="grid grid-cols-2 gap-1.5 overflow-y-auto pr-0.5">
                {(Object.keys(PRESET_META) as Array<Exclude<PresetPackId, 'custom'>>).map(
                  (packId) => {
                    const active = config.presetPack === packId;
                    return (
                      <button
                        key={packId}
                        type="button"
                        onClick={() => {
                          onQuickSelectPreset(packId);
                          setQuickModal(null);
                        }}
                        className={`truncate rounded-xl border px-2.5 py-2 text-left text-xs font-semibold transition ${
                          active
                            ? 'border-cyan-400 bg-cyan-400 text-slate-950'
                            : 'border-slate-800 bg-slate-900/80 text-slate-200 hover:border-slate-600'
                        }`}
                      >
                        {PRESET_META[packId].label}
                      </button>
                    );
                  }
                )}
              </div>
            ) : (
              <>
                <div className="mb-2 flex items-center gap-1.5">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                    <input
                      type="text"
                      value={quickPredSearch}
                      onChange={(e) => setQuickPredSearch(e.target.value)}
                      placeholder="Cerca squadra..."
                      className="w-full rounded-lg border border-slate-800 bg-slate-900 py-1.5 pr-2.5 pl-8 text-xs text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
                    />
                  </div>
                  {config.predictionId && (
                    <button
                      type="button"
                      onClick={() => {
                        onQuickSetPrediction(null);
                        setQuickModal(null);
                      }}
                      className="shrink-0 rounded-lg border border-slate-700 px-2 py-1.5 text-[11px] font-semibold text-rose-300 hover:border-rose-400/60"
                    >
                      Nessuno
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-1.5 overflow-y-auto pr-0.5">
                  {sortedQuickContestants.map((c) => {
                    const isPick = config.predictionId === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          onQuickSetPrediction(c.id);
                          setQuickModal(null);
                          setQuickPredSearch('');
                        }}
                        className={`flex flex-col items-center gap-1 rounded-lg border p-1.5 text-center transition ${
                          isPick
                            ? 'border-emerald-400 bg-emerald-400/20 text-white'
                            : 'border-slate-800 bg-slate-900/75 text-slate-300 hover:border-emerald-400/50 hover:text-white'
                        }`}
                      >
                        <img src={c.badgeDataUrl} alt={c.name} className="h-8 w-8 rounded-full" />
                        <span className="w-full truncate text-[10px] font-medium">{c.name}</span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Paused Indicator */}
      {gameState === 'PAUSED' && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center pt-12">
          <button
            type="button"
            onClick={onStartFromIdle}
            className="pointer-events-auto rounded-full border border-white/25 bg-slate-950/85 px-7 py-3 text-base font-bold tracking-widest text-white uppercase backdrop-blur-md transition hover:border-cyan-400/60 hover:bg-slate-900"
          >
            In Pausa · Riprendi
          </button>
        </div>
      )}

      {/* Countdown Overlay (3, 2, 1, VIA! — tap per saltare) */}
      {gameState === 'COUNTDOWN' && countdownValue && (
        <div
          onClick={onSkipCountdown}
          title="Tocca per saltare il conto alla rovescia"
          className="absolute inset-0 flex cursor-pointer flex-col items-center justify-center pt-12 select-none"
        >
          <div
            key={countdownValue}
            className="animate-countdown-pop font-display text-[clamp(76px,24cqw,128px)] leading-none font-black tracking-tight text-[#FACC15] drop-shadow-[0_0_32px_rgba(250,204,21,0.65)]"
          >
            {countdownValue}
          </div>
          <span className="mt-2 text-[10px] font-semibold tracking-widest text-slate-400 uppercase">
            Tocca per saltare
          </span>
        </div>
      )}

      {/* Group Stage Completed Overlay (Torneo a Gironi) */}
      {gameState === 'ROUND_END' && groupQualifiers && tournamentInfo && (
        <div className="absolute inset-0 flex flex-col items-center justify-center overflow-y-auto bg-slate-950/60 px-[5cqw] pt-[12cqw] pb-[6cqw] backdrop-blur-[2px]">
          <div className="animate-winner-reveal flex w-full max-w-[340px] flex-col items-center text-center">
            <span className="text-[clamp(10px,2.4cqw,12px)] font-extrabold tracking-[0.24em] text-cyan-300 uppercase">
              Qualificate alla Finale
            </span>
            <h2 className="font-display mt-1 text-[clamp(26px,7.5cqw,40px)] leading-none font-black tracking-wide text-white uppercase">
              {tournamentInfo.roundLabel.split('·')[0].trim()}
            </h2>

            <div className="mt-4 grid w-full grid-cols-2 gap-2 rounded-2xl border border-white/12 bg-slate-950/80 p-3 backdrop-blur-md">
              {groupQualifiers.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center gap-2 rounded-xl bg-white/[0.05] px-2.5 py-2"
                >
                  <img
                    src={c.badgeDataUrl}
                    alt={c.name}
                    className="h-8 w-8 shrink-0 rounded-full ring-2 ring-cyan-400/60"
                  />
                  <span className="truncate text-xs font-bold text-white">{c.name}</span>
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={onNextTournamentRound}
                className="rounded-full bg-[#FACC15] px-7 py-3 text-sm font-extrabold tracking-wider text-slate-950 uppercase shadow-[0_8px_24px_rgba(250,204,21,0.4)] transition-transform duration-150 hover:scale-105 hover:bg-yellow-300 active:scale-95"
              >
                {tournamentInfo.nextRoundLabel}
              </button>
              <button
                type="button"
                onClick={onBackToMenu}
                className="flex items-center gap-1.5 rounded-full border border-white/25 bg-slate-900/85 px-4 py-3 text-xs font-bold tracking-wider text-slate-200 uppercase backdrop-blur-md transition hover:border-cyan-400/60 hover:text-white active:scale-95"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Menu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Winner Celebration Overlay with Top 3 Podium */}
      {gameState === 'WINNER' && winnerInfo && (
        <div className="absolute inset-0 flex flex-col items-center justify-center overflow-y-auto bg-slate-950/50 px-[4.5cqw] pt-[12cqw] pb-[6cqw] backdrop-blur-[2px]">
          <div className="animate-winner-reveal flex w-full max-w-[340px] flex-col items-center text-center">
            <span className="text-[clamp(10px,2.4cqw,12px)] font-extrabold tracking-[0.26em] text-[#FACC15] uppercase drop-shadow">
              Campione
            </span>

            <div className="relative my-[2.5cqw] flex items-center justify-center">
              <div className="absolute h-[clamp(112px,30cqw,176px)] w-[clamp(112px,30cqw,176px)] rounded-full bg-[#FACC15]/25 blur-2xl" />
              <img
                src={winnerInfo.contestant.badgeDataUrl}
                alt={winnerInfo.contestant.name}
                className="relative h-[clamp(84px,23cqw,128px)] w-[clamp(84px,23cqw,128px)] rounded-full shadow-[0_0_44px_rgba(250,204,21,0.55)] ring-4 ring-[#FACC15]"
              />
            </div>

            <h2 className="font-display text-[clamp(26px,8.2cqw,46px)] leading-none font-black tracking-wide text-white uppercase drop-shadow-lg">
              {winnerInfo.contestant.name}
            </h2>
            <p className="mt-1 text-[clamp(10px,2.3cqw,12px)] font-semibold tracking-wider text-slate-300 uppercase tabular-nums">
              1° Posto · Superate {winnerInfo.totalContestants - 1} · {winnerInfo.durationSeconds}s
            </p>

            {/* Podio Top 3 oppure Classifica Completa */}
            {showFullRanking ? (
              <div className="mt-3.5 flex w-full flex-col rounded-2xl border border-white/15 bg-slate-950/90 p-2.5 backdrop-blur-md">
                <div className="mb-2 flex items-center gap-1.5">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                    <input
                      type="text"
                      value={rankingSearch}
                      onChange={(e) => setRankingSearch(e.target.value)}
                      placeholder="Cerca in classifica..."
                      className="w-full rounded-lg border border-slate-800 bg-slate-900 py-1 pr-2 pl-7 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowFullRanking(false)}
                    className="rounded-lg border border-slate-700 px-2 py-1 text-[11px] font-bold text-slate-300 hover:text-white"
                  >
                    Podio
                  </button>
                </div>
                <div className="max-h-52 space-y-1 overflow-y-auto pr-0.5 text-left">
                  {filteredRanking.map((entry) => {
                    const isPick = config.predictionId === entry.contestant.id;
                    return (
                      <div
                        key={`${entry.rank}-${entry.contestant.id}`}
                        className={`flex items-center justify-between rounded-lg px-2 py-1 ${
                          entry.rank === 1
                            ? 'bg-amber-400/15'
                            : isPick
                              ? 'bg-emerald-500/20 ring-1 ring-emerald-400/50'
                              : 'bg-white/[0.03]'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="w-6 shrink-0 font-mono text-[11px] font-bold text-slate-400 tabular-nums">
                            {entry.rank}°
                          </span>
                          <img
                            src={entry.contestant.badgeDataUrl}
                            alt={entry.contestant.name}
                            className="h-5 w-5 shrink-0 rounded-full"
                          />
                          <span className="truncate text-xs font-semibold text-white">
                            {entry.contestant.name}
                          </span>
                        </div>
                        <span className="ml-2 shrink-0 font-mono text-[10px] text-slate-400 tabular-nums">
                          {entry.timeSec}s
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              winnerInfo.podium.length > 1 && (
                <div className="mt-4 w-full space-y-1.5 rounded-2xl border border-white/12 bg-slate-950/75 p-2.5 backdrop-blur-md">
                  {winnerInfo.podium.map((entry) => {
                    const badgeStyle =
                      entry.rank === 1
                        ? 'bg-[#FACC15] text-slate-950'
                        : entry.rank === 2
                          ? 'bg-slate-300 text-slate-950'
                          : 'bg-amber-700 text-amber-50';
                    return (
                      <div
                        key={`${entry.rank}-${entry.contestant.id}`}
                        className={`flex items-center justify-between rounded-xl px-2.5 py-1.5 ${
                          entry.rank === 1 ? 'bg-amber-400/12' : 'bg-white/[0.03]'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-black tabular-nums ${badgeStyle}`}
                          >
                            {entry.rank}°
                          </span>
                          <img
                            src={entry.contestant.badgeDataUrl}
                            alt={entry.contestant.name}
                            className="h-6 w-6 shrink-0 rounded-full ring-1 ring-white/25"
                          />
                          <span className="truncate text-xs font-bold text-white">
                            {entry.contestant.name}
                          </span>
                        </div>
                        <span className="ml-2 shrink-0 font-mono text-[11px] font-semibold text-slate-400 tabular-nums">
                          {entry.timeSec}s
                        </span>
                      </div>
                    );
                  })}
                </div>
              )
            )}

            {/* Risultato Pronostico Pre-Partita */}
            {winnerInfo.predictionResult && !showFullRanking && (
              <div
                className={`mt-2.5 w-full rounded-xl border px-3 py-2 text-xs font-bold ${
                  winnerInfo.predictionResult.isCorrect
                    ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                    : 'border-white/12 bg-slate-900/80 text-slate-300'
                }`}
              >
                {winnerInfo.predictionResult.isCorrect ? (
                  <span>
                    Pronostico centrato! {winnerInfo.predictionResult.contestant.name} ha vinto!
                  </span>
                ) : (
                  <span>
                    La tua scelta ({winnerInfo.predictionResult.contestant.name}) è arrivata{' '}
                    <span className="text-white">
                      {winnerInfo.predictionResult.rank}° su {winnerInfo.predictionResult.total}
                    </span>{' '}
                    · {winnerInfo.predictionResult.timeSec}s
                  </span>
                )}
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={onPlayAgain}
                className="rounded-full bg-[#FACC15] px-5 py-2.5 text-xs font-extrabold tracking-wider text-slate-950 uppercase shadow-[0_8px_24px_rgba(250,204,21,0.4)] transition-transform duration-150 hover:scale-105 hover:bg-yellow-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FACC15] active:scale-95"
              >
                Gioca Ancora
              </button>
              <button
                type="button"
                onClick={onBackToMenu}
                title="Torna al menu per cambiare campionato o pronostico"
                className="flex items-center gap-1.5 rounded-full border border-white/25 bg-slate-900/85 px-3.5 py-2.5 text-xs font-bold tracking-wider text-white uppercase backdrop-blur-md transition hover:border-cyan-400/60 hover:bg-slate-800 active:scale-95"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-slate-300" />
                Indietro
              </button>
              <button
                type="button"
                onClick={() => setShowFullRanking((v) => !v)}
                className="flex items-center gap-1.5 rounded-full border border-white/25 bg-slate-900/85 px-3.5 py-2.5 text-xs font-bold tracking-wider text-white uppercase backdrop-blur-md transition hover:border-cyan-400/60 hover:bg-slate-800 active:scale-95"
              >
                <ListOrdered className="h-3.5 w-3.5 text-cyan-300" />
                {showFullRanking ? 'Podio' : `Classifica (${winnerInfo.fullRanking.length})`}
              </button>
              <button
                type="button"
                onClick={() => downloadPodiumPoster(winnerInfo, config)}
                title="Scarica copertina Podio PNG 9:16"
                className="flex items-center gap-1.5 rounded-full border border-white/25 bg-slate-900/85 px-3.5 py-2.5 text-xs font-bold tracking-wider text-white uppercase backdrop-blur-md transition hover:border-cyan-400/60 hover:bg-slate-800 active:scale-95"
              >
                <Download className="h-3.5 w-3.5 text-cyan-300" />
                PNG
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Live Elimination Ticker */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[3.5cqw] flex justify-center px-[3.5cqw] select-none">
        {lastElimination ? (
          <div
            key={lastElimination.id}
            className="animate-ticker-pop flex max-w-[94%] items-center gap-2.5 rounded-full border border-white/15 bg-slate-950/85 py-1.5 pr-4 pl-2 shadow-[0_8px_24px_rgba(0,0,0,0.45)] backdrop-blur-md"
          >
            <img
              src={lastElimination.contestant.badgeDataUrl}
              alt={lastElimination.contestant.name}
              className="h-[clamp(24px,6cqw,32px)] w-[clamp(24px,6cqw,32px)] shrink-0 rounded-full ring-1 ring-white/30"
            />
            <span className="truncate text-[clamp(12px,3.1cqw,16px)] font-bold tracking-tight text-white">
              <span className="text-slate-100">{lastElimination.contestant.name}</span>{' '}
              <span className="text-rose-400">è FUORI!</span>
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-full border border-white/12 bg-slate-950/70 px-4 py-1.5 text-[clamp(10px,2.4cqw,12px)] font-semibold tracking-wide text-slate-300 backdrop-blur-md">
            <span>L&apos;ultima squadra rimasta nell&apos;anello vince</span>
          </div>
        )}
      </div>
    </div>
  );
};
