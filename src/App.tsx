import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw, Settings, Square, Video, Volume2, VolumeX } from 'lucide-react';
import { ArenaStage } from './components/ArenaStage';
import { CreatorDrawer } from './components/CreatorDrawer';
import {
  buildPresetContestants,
  getLeaguesTeamCount,
  getPresetFixedCount,
  PRESET_META,
} from './data/presets';
import {
  ArenaThemeId,
  EliminationEvent,
  GameState,
  HallOfFameEntry,
  LeagueId,
  PresetPackId,
  RenderedContestant,
  SimulationConfig,
  TournamentBannerInfo,
  WinnerInfo,
} from './types/arena';
import {
  hydrateOfficialLogos,
  loadCustomLogoContestants,
  renderContestantBadges,
} from './utils/badgeGenerator';
import { soundEngine } from './utils/soundEngine';

const CONFIG_STORAGE_KEY = 'battleclub_config_v2';
const HOF_STORAGE_KEY = 'battleclub_hof_v1';

const DEFAULT_PHYSICS = {
  ringSpeed: 1.5,
  gapDegrees: 45,
  gravity: 0.9,
  restitution: 0.98,
  ballRadius: 27,
};

const INITIAL_CONFIG: SimulationConfig = {
  titlePrefix: PRESET_META.top5.titlePrefix,
  titleHighlight: PRESET_META.top5.titleHighlight,
  counterLabel: PRESET_META.top5.counterLabel,
  contestantCount: PRESET_META.top5.defaultCount,
  presetPack: 'top5',
  selectedLeagues: ['seriea', 'premier'],
  favoriteIds: [],
  excludedIds: [],
  predictionId: null,
  ...DEFAULT_PHYSICS,
  simSpeedMultiplier: 1,
  arenaTheme: 'neon',
  countdownEnabled: true,
  suddenDeathEnabled: true,
  shrinkingRingEnabled: false,
  doubleRingEnabled: false,
  shockwaveEnabled: true,
  pinballBumpersEnabled: false,
  slowMoFinaleEnabled: true,
  tournamentModeEnabled: false,
};

const GROUP_LETTERS = ['A', 'B', 'C', 'D'];

interface TournamentSession {
  groups: RenderedContestant[][];
  stage: 'GROUP' | 'FINAL';
  groupIndex: number;
  qualifiersPerGroup: number;
  qualified: RenderedContestant[];
}

function createTournamentSession(contestants: RenderedContestant[]): TournamentSession | null {
  if (contestants.length < 10) return null;
  const shuffled = [...contestants];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = tmp;
  }

  const groupCount = contestants.length >= 24 ? 4 : 2;
  const groups: RenderedContestant[][] = Array.from({ length: groupCount }, () => []);
  shuffled.forEach((c, idx) => {
    groups[idx % groupCount].push(c);
  });

  const minGroupSize = Math.min(...groups.map((g) => g.length));
  const qualifiersPerGroup = minGroupSize >= 6 ? 4 : 2;

  return {
    groups,
    stage: 'GROUP',
    groupIndex: 0,
    qualifiersPerGroup,
    qualified: [],
  };
}

function loadSavedConfig(): SimulationConfig {
  try {
    const raw = window.localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return INITIAL_CONFIG;
    const parsed = JSON.parse(raw) as Partial<SimulationConfig>;
    const rawPack = parsed.presetPack;
    const pack: Exclude<PresetPackId, 'custom'> =
      rawPack && rawPack !== 'custom' && rawPack in PRESET_META
        ? rawPack
        : 'top5';
    const selectedLeagues =
      Array.isArray(parsed.selectedLeagues) && parsed.selectedLeagues.length > 0
        ? parsed.selectedLeagues
        : INITIAL_CONFIG.selectedLeagues;
    const merged: SimulationConfig = {
      ...INITIAL_CONFIG,
      ...parsed,
      presetPack: pack,
      selectedLeagues,
      contestantCount: getPresetFixedCount(pack, selectedLeagues),
      favoriteIds: Array.isArray(parsed.favoriteIds) ? parsed.favoriteIds.slice(0, 5) : [],
      excludedIds: Array.isArray(parsed.excludedIds) ? parsed.excludedIds : [],
      predictionId: typeof parsed.predictionId === 'string' ? parsed.predictionId : null,
      simSpeedMultiplier:
        parsed.simSpeedMultiplier === 1.5 || parsed.simSpeedMultiplier === 2
          ? parsed.simSpeedMultiplier
          : 1,
      arenaTheme: parsed.arenaTheme ?? 'neon',
      tournamentModeEnabled: Boolean(parsed.tournamentModeEnabled),
    };
    return merged;
  } catch {
    return INITIAL_CONFIG;
  }
}

function loadSavedHallOfFame(): HallOfFameEntry[] {
  try {
    const raw = window.localStorage.getItem(HOF_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [config, setConfig] = useState<SimulationConfig>(() => loadSavedConfig());
  const [hallOfFame, setHallOfFame] = useState<HallOfFameEntry[]>(() => loadSavedHallOfFame());
  const [gameState, setGameState] = useState<GameState>('IDLE');
  const [resetSignal, setResetSignal] = useState(0);
  const [recordToggleSignal, setRecordToggleSignal] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [remainingCount, setRemainingCount] = useState(config.contestantCount);
  const [lastElimination, setLastElimination] = useState<EliminationEvent | null>(null);
  const [winnerInfo, setWinnerInfo] = useState<WinnerInfo | null>(null);
  const [countdownValue, setCountdownValue] = useState<string | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cleanMode, setCleanMode] = useState(false);
  const [cleanHintVisible, setCleanHintVisible] = useState(false);
  const [muted, setMuted] = useState(false);

  const [customLogos, setCustomLogos] = useState<RenderedContestant[]>([]);
  const [tournamentSession, setTournamentSession] = useState<TournamentSession | null>(null);
  const [groupQualifiers, setGroupQualifiers] = useState<RenderedContestant[] | null>(null);
  const countdownTimersRef = useRef<number[]>([]);

  useEffect(() => {
    try {
      const toSave =
        config.presetPack === 'custom' ? { ...config, presetPack: 'top5' as PresetPackId } : config;
      window.localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(toSave));
    } catch {
      // Ignore storage quota errors
    }
  }, [config]);

  useEffect(() => {
    try {
      window.localStorage.setItem(HOF_STORAGE_KEY, JSON.stringify(hallOfFame.slice(0, 40)));
    } catch {
      // Ignore storage quota errors
    }
  }, [hallOfFame]);

  const clearCountdownTimers = useCallback(() => {
    countdownTimersRef.current.forEach((id) => window.clearTimeout(id));
    countdownTimersRef.current = [];
  }, []);

  // Genera i badge base (sincroni) e poi idrata i loghi ufficiali reali PNG
  const baseContestants = useMemo<RenderedContestant[]>(() => {
    if (config.presetPack === 'custom' && customLogos.length > 0) {
      const list: RenderedContestant[] = [];
      for (let i = 0; i < config.contestantCount; i++) {
        const base = customLogos[i % customLogos.length];
        const cycle = Math.floor(i / customLogos.length);
        list.push(
          cycle === 0
            ? base
            : {
                ...base,
                id: `${base.id}-copy-${i}`,
                name: `${base.name} ${cycle + 1}`,
              }
        );
      }
      return list;
    }

    const pack = config.presetPack === 'custom' ? 'top5' : config.presetPack;
    const defs = buildPresetContestants(pack, config.contestantCount, config.selectedLeagues);
    return renderContestantBadges(defs);
  }, [config.presetPack, config.contestantCount, config.selectedLeagues, customLogos]);

  const [poolContestants, setPoolContestants] = useState<RenderedContestant[]>(baseContestants);

  useEffect(() => {
    let cancelled = false;
    setPoolContestants(baseContestants);

    const hasOfficialUrls = baseContestants.some(
      (c) => Boolean(c.imageUrl) && !c.imageUrl!.startsWith('data:')
    );
    if (!hasOfficialUrls) return;

    hydrateOfficialLogos(baseContestants).then((hydrated) => {
      if (!cancelled && hydrated !== baseContestants) {
        setPoolContestants(hydrated);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [baseContestants]);

  const activeContestants = useMemo(() => {
    if (config.excludedIds.length === 0) return poolContestants;
    const excludedSet = new Set(config.excludedIds);
    const filtered = poolContestants.filter((c) => !excludedSet.has(c.id));
    return filtered.length >= 2 ? filtered : poolContestants;
  }, [poolContestants, config.excludedIds]);

  // Crea o aggiorna la sessione gironi quando la Modalità Torneo è attiva e il pool cambia
  const activePoolKey = useMemo(
    () => activeContestants.map((c) => c.id).join('|'),
    [activeContestants]
  );

  useEffect(() => {
    if (!config.tournamentModeEnabled) {
      setTournamentSession(null);
      setGroupQualifiers(null);
      return;
    }
    setTournamentSession(createTournamentSession(activeContestants));
    setGroupQualifiers(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.tournamentModeEnabled, activePoolKey]);

  // Aggiorna in-place i badge idratati dentro tournamentSession senza resettare i gironi
  useEffect(() => {
    setTournamentSession((prev) => {
      if (!prev) return prev;
      const byId = new Map(activeContestants.map((c) => [c.id, c]));
      return {
        ...prev,
        groups: prev.groups.map((g) => g.map((c) => byId.get(c.id) ?? c)),
        qualified: prev.qualified.map((c) => byId.get(c.id) ?? c),
      };
    });
  }, [activeContestants]);

  const stageContestants = useMemo(() => {
    if (!config.tournamentModeEnabled || !tournamentSession) {
      return activeContestants;
    }
    if (tournamentSession.stage === 'FINAL') {
      return tournamentSession.qualified;
    }
    return tournamentSession.groups[tournamentSession.groupIndex] ?? activeContestants;
  }, [config.tournamentModeEnabled, tournamentSession, activeContestants]);

  const tournamentInfo = useMemo<TournamentBannerInfo | null>(() => {
    if (!config.tournamentModeEnabled || !tournamentSession) return null;
    if (tournamentSession.stage === 'FINAL') {
      return {
        stage: 'FINAL',
        roundLabel: `GRANDE FINALE · ${tournamentSession.qualified.length} CLUB`,
        targetSurvivors: 1,
        isLastGroup: true,
        nextRoundLabel: 'Gioca Ancora',
      };
    }
    const letter = GROUP_LETTERS[tournamentSession.groupIndex] ?? String(tournamentSession.groupIndex + 1);
    const total = tournamentSession.groups.length;
    const isLastGroup = tournamentSession.groupIndex >= total - 1;
    const nextLetter = GROUP_LETTERS[tournamentSession.groupIndex + 1] ?? String(tournamentSession.groupIndex + 2);
    return {
      stage: 'GROUP',
      roundLabel: `GIRONE ${letter} (${tournamentSession.groupIndex + 1}/${total}) · TOP ${tournamentSession.qualifiersPerGroup}`,
      targetSurvivors: tournamentSession.qualifiersPerGroup,
      isLastGroup,
      nextRoundLabel: isLastGroup ? 'Avvia Grande Finale!' : `Avvia Girone ${nextLetter}`,
    };
  }, [config.tournamentModeEnabled, tournamentSession]);

  useEffect(() => {
    if (gameState === 'IDLE') {
      setRemainingCount(stageContestants.length);
    }
  }, [stageContestants.length, gameState]);

  const startBattleSequence = useCallback(() => {
    soundEngine.unlock();
    clearCountdownTimers();

    setGameState('COUNTDOWN');
    const steps = ['3', '2', '1', 'VIA!'];
    steps.forEach((label, idx) => {
      const t = window.setTimeout(() => {
        setCountdownValue(label);
        const isGo = label === 'VIA!';
        soundEngine.playCountdownTick(isGo);
        if (isGo) {
          const runTimer = window.setTimeout(() => {
            setCountdownValue(null);
            setGameState('RUNNING');
          }, 340);
          countdownTimersRef.current.push(runTimer);
        }
      }, idx * 580);
      countdownTimersRef.current.push(t);
    });
  }, [clearCountdownTimers]);

  const handleSkipCountdown = useCallback(() => {
    soundEngine.unlock();
    clearCountdownTimers();
    setCountdownValue(null);
    setGameState('RUNNING');
  }, [clearCountdownTimers]);

  const handleReset = useCallback(() => {
    clearCountdownTimers();
    setCountdownValue(null);
    setGameState('IDLE');
    setLastElimination(null);
    setWinnerInfo(null);
    setGroupQualifiers(null);
    if (config.tournamentModeEnabled) {
      const fresh = createTournamentSession(activeContestants);
      setTournamentSession(fresh);
      setRemainingCount(fresh ? fresh.groups[0].length : activeContestants.length);
    } else {
      setRemainingCount(activeContestants.length);
    }
    setResetSignal((n) => n + 1);
  }, [clearCountdownTimers, activeContestants, config.tournamentModeEnabled]);

  const handlePlayAgain = useCallback(() => {
    clearCountdownTimers();
    setCountdownValue(null);
    setLastElimination(null);
    setWinnerInfo(null);
    setGroupQualifiers(null);
    if (config.tournamentModeEnabled) {
      const fresh = createTournamentSession(activeContestants);
      setTournamentSession(fresh);
      setRemainingCount(fresh ? fresh.groups[0].length : activeContestants.length);
    } else {
      setRemainingCount(activeContestants.length);
    }
    setResetSignal((n) => n + 1);
    const t = window.setTimeout(() => {
      startBattleSequence();
    }, 30);
    countdownTimersRef.current.push(t);
  }, [clearCountdownTimers, activeContestants, config.tournamentModeEnabled, startBattleSequence]);

  const handleGroupComplete = useCallback((survivors: RenderedContestant[]) => {
    setGroupQualifiers(survivors);
    setGameState('ROUND_END');
    setTournamentSession((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        qualified: [...prev.qualified, ...survivors],
      };
    });
  }, []);

  const handleNextTournamentRound = useCallback(() => {
    clearCountdownTimers();
    setCountdownValue(null);
    setLastElimination(null);
    setGroupQualifiers(null);
    setTournamentSession((prev) => {
      if (!prev) return prev;
      const isLastGroup = prev.groupIndex >= prev.groups.length - 1;
      if (isLastGroup) {
        return {
          ...prev,
          stage: 'FINAL',
        };
      }
      return {
        ...prev,
        groupIndex: prev.groupIndex + 1,
      };
    });
    setResetSignal((n) => n + 1);
    const t = window.setTimeout(() => {
      startBattleSequence();
    }, 40);
    countdownTimersRef.current.push(t);
  }, [clearCountdownTimers, startBattleSequence]);

  const handleStartOrPause = useCallback(() => {
    soundEngine.unlock();
    if (gameState === 'IDLE') {
      startBattleSequence();
    } else if (gameState === 'PAUSED') {
      setGameState('RUNNING');
    } else if (gameState === 'RUNNING') {
      setGameState('PAUSED');
    } else if (gameState === 'COUNTDOWN') {
      handleSkipCountdown();
    } else if (gameState === 'ROUND_END') {
      handleNextTournamentRound();
    } else if (gameState === 'WINNER') {
      handlePlayAgain();
    }
  }, [
    gameState,
    startBattleSequence,
    handleSkipCountdown,
    handleNextTournamentRound,
    handlePlayAgain,
  ]);

  const handleToggleMute = useCallback(() => {
    soundEngine.unlock();
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      return next;
    });
  }, []);

  const handleUpdateConfig = useCallback(
    (patch: Partial<SimulationConfig>) => {
      const needsReset =
        patch.contestantCount !== undefined ||
        patch.gapDegrees !== undefined ||
        patch.ballRadius !== undefined ||
        patch.doubleRingEnabled !== undefined ||
        patch.pinballBumpersEnabled !== undefined ||
        patch.tournamentModeEnabled !== undefined;

      setConfig((prev) => ({ ...prev, ...patch }));

      if (needsReset && gameState !== 'IDLE') {
        clearCountdownTimers();
        setCountdownValue(null);
        setGameState('IDLE');
        setLastElimination(null);
        setWinnerInfo(null);
        setResetSignal((n) => n + 1);
      }
    },
    [gameState, clearCountdownTimers]
  );

  const handleSelectPreset = useCallback(
    (pack: Exclude<PresetPackId, 'custom'>) => {
      const meta = PRESET_META[pack];
      clearCountdownTimers();
      setCountdownValue(null);
      setGameState('IDLE');
      setLastElimination(null);
      setWinnerInfo(null);
      setConfig((prev) => {
        const nextCount =
          pack === 'duel' ? getLeaguesTeamCount(prev.selectedLeagues) : meta.defaultCount;
        setRemainingCount(nextCount);
        return {
          ...prev,
          presetPack: pack,
          contestantCount: nextCount,
          titlePrefix: meta.titlePrefix,
          titleHighlight: meta.titleHighlight,
          counterLabel: meta.counterLabel,
          favoriteIds: [],
          excludedIds: [],
          predictionId: null,
        };
      });
      setResetSignal((n) => n + 1);
    },
    [clearCountdownTimers]
  );

  const handleToggleLeague = useCallback(
    (leagueId: LeagueId) => {
      clearCountdownTimers();
      setCountdownValue(null);
      setGameState('IDLE');
      setLastElimination(null);
      setWinnerInfo(null);
      setConfig((prev) => {
        const exists = prev.selectedLeagues.includes(leagueId);
        if (exists && prev.selectedLeagues.length <= 1) {
          return prev;
        }
        const nextLeagues = exists
          ? prev.selectedLeagues.filter((l) => l !== leagueId)
          : [...prev.selectedLeagues, leagueId];
        const nextCount = getLeaguesTeamCount(nextLeagues);
        setRemainingCount(nextCount);
        return {
          ...prev,
          presetPack: 'duel',
          selectedLeagues: nextLeagues,
          contestantCount: nextCount,
          favoriteIds: [],
          excludedIds: [],
          predictionId: null,
        };
      });
      setResetSignal((n) => n + 1);
    },
    [clearCountdownTimers]
  );

  const handleToggleFavorite = useCallback((id: string) => {
    setConfig((prev) => {
      const exists = prev.favoriteIds.includes(id);
      const next = exists
        ? prev.favoriteIds.filter((f) => f !== id)
        : [...prev.favoriteIds.slice(-4), id];
      return { ...prev, favoriteIds: next };
    });
  }, []);

  const handleClearFavorites = useCallback(() => {
    setConfig((prev) => ({ ...prev, favoriteIds: [] }));
  }, []);

  const handleToggleExcluded = useCallback(
    (id: string) => {
      clearCountdownTimers();
      setCountdownValue(null);
      setGameState('IDLE');
      setLastElimination(null);
      setWinnerInfo(null);
      setConfig((prev) => {
        const exists = prev.excludedIds.includes(id);
        if (!exists && poolContestants.length - prev.excludedIds.length <= 2) {
          return prev;
        }
        const nextExcluded = exists
          ? prev.excludedIds.filter((x) => x !== id)
          : [...prev.excludedIds, id];
        const nextFavs = exists ? prev.favoriteIds : prev.favoriteIds.filter((f) => f !== id);
        const nextPred = !exists && prev.predictionId === id ? null : prev.predictionId;
        return {
          ...prev,
          excludedIds: nextExcluded,
          favoriteIds: nextFavs,
          predictionId: nextPred,
        };
      });
      setResetSignal((n) => n + 1);
    },
    [clearCountdownTimers, poolContestants.length]
  );

  const handleSelectAllContestants = useCallback(() => {
    clearCountdownTimers();
    setCountdownValue(null);
    setGameState('IDLE');
    setLastElimination(null);
    setWinnerInfo(null);
    setConfig((prev) => ({ ...prev, excludedIds: [] }));
    setResetSignal((n) => n + 1);
  }, [clearCountdownTimers]);

  const handleSetPrediction = useCallback((id: string | null) => {
    setConfig((prev) => ({
      ...prev,
      predictionId: prev.predictionId === id ? null : id,
      excludedIds: id ? prev.excludedIds.filter((x) => x !== id) : prev.excludedIds,
    }));
  }, []);

  const handleSetArenaTheme = useCallback((arenaTheme: ArenaThemeId) => {
    setConfig((prev) => ({ ...prev, arenaTheme }));
  }, []);

  const handleUploadLogos = useCallback(
    async (files: FileList) => {
      const loaded = await loadCustomLogoContestants(files);
      if (loaded.length === 0) return;

      clearCountdownTimers();
      setCountdownValue(null);
      setGameState('IDLE');
      setLastElimination(null);
      setWinnerInfo(null);
      setCustomLogos(loaded);
      const nextCount =
        loaded.length >= 10 ? Math.min(150, loaded.length) : config.contestantCount;
      setRemainingCount(nextCount);
      setConfig((prev) => ({
        ...prev,
        presetPack: 'custom',
        contestantCount: nextCount,
        favoriteIds: [],
        excludedIds: [],
        predictionId: null,
      }));
      setResetSignal((n) => n + 1);
    },
    [clearCountdownTimers, config.contestantCount]
  );

  const handleClearCustomLogos = useCallback(() => {
    setCustomLogos([]);
    handleSelectPreset('top5');
  }, [handleSelectPreset]);

  const handleResetPhysicsDefaults = useCallback(() => {
    handleUpdateConfig(DEFAULT_PHYSICS);
  }, [handleUpdateConfig]);

  const handleClearHallOfFame = useCallback(() => {
    setHallOfFame([]);
  }, []);

  const handleToggleRecord = useCallback(() => {
    soundEngine.unlock();
    setRecordToggleSignal((n) => n + 1);
  }, []);

  // Scorciatoie da tastiera: H per modalità pulita, R per registra video, Spazio per Avvia/Pausa
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditingText =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;
      if (isEditingText) return;

      if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        setCleanMode((prev) => {
          const next = !prev;
          if (next) {
            setDrawerOpen(false);
            setCleanHintVisible(true);
            window.setTimeout(() => setCleanHintVisible(false), 1800);
          }
          return next;
        });
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleToggleRecord();
      } else if (e.code === 'Space') {
        e.preventDefault();
        handleStartOrPause();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleStartOrPause, handleToggleRecord]);

  useEffect(() => {
    return () => clearCountdownTimers();
  }, [clearCountdownTimers]);

  return (
    <main className="relative flex h-dvh w-screen flex-col items-center justify-center overflow-hidden bg-[#040711] sm:p-2">
      {/* Alone ambientale dietro lo stage 9:16 */}
      <div
        className="pointer-events-none absolute inset-0 hidden sm:block"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(14, 116, 144, 0.16) 0%, rgba(4, 7, 17, 0) 64%)',
        }}
      />

      {/* Controlli rapidi: barra dedicata su mobile, floating in alto a destra su desktop (nascosti con tasto H) */}
      {!cleanMode && (
        <div className="z-30 flex w-full shrink-0 items-center justify-end gap-2 px-3 pt-2 pb-1 sm:fixed sm:top-4 sm:right-4 sm:w-auto sm:p-0">
          <button
            type="button"
            onClick={handleToggleRecord}
            title={isRecording ? 'Ferma e Scarica Video (R)' : 'Registra Video 9:16 (R)'}
            aria-label={isRecording ? 'Ferma Registrazione' : 'Registra Video 9:16'}
            className={`flex h-9 items-center justify-center gap-1.5 rounded-full border backdrop-blur-md transition focus-visible:outline-2 focus-visible:outline-cyan-400 sm:h-10 ${
              isRecording
                ? 'border-rose-400/70 bg-rose-600/90 px-3 text-white shadow-[0_0_20px_rgba(244,63,94,0.5)] sm:px-3.5'
                : 'w-9 border-white/12 bg-slate-950/75 text-slate-300 hover:border-rose-400/60 hover:text-rose-300 sm:w-10'
            }`}
          >
            {isRecording ? (
              <>
                <Square className="h-3.5 w-3.5 fill-current" />
                <span className="text-xs font-extrabold tracking-wider uppercase">REC</span>
              </>
            ) : (
              <Video className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            title="Reset Arena"
            aria-label="Reset Arena"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-slate-950/75 text-slate-300 backdrop-blur-md transition hover:border-cyan-400/50 hover:text-white focus-visible:outline-2 focus-visible:outline-cyan-400 sm:h-10 sm:w-10"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={handleToggleMute}
            title={muted ? 'Attiva Audio' : 'Disattiva Audio'}
            aria-label={muted ? 'Attiva Audio' : 'Disattiva Audio'}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-slate-950/75 text-slate-300 backdrop-blur-md transition hover:border-cyan-400/50 hover:text-white focus-visible:outline-2 focus-visible:outline-cyan-400 sm:h-10 sm:w-10"
          >
            {muted ? (
              <VolumeX className="h-4 w-4 text-rose-400" />
            ) : (
              <Volume2 className="h-4 w-4 text-cyan-300" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            title="Apri Controlli Arena (H per Modalità Pulita)"
            aria-label="Apri Controlli Arena"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-slate-950/75 text-slate-200 backdrop-blur-md transition hover:border-cyan-400/60 hover:text-cyan-300 focus-visible:outline-2 focus-visible:outline-cyan-400 sm:h-10 sm:w-10"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Stage Verticale 9:16 centrato (container-type:size per mantenere il rapporto 9:16 esatto su ogni schermo) */}
      <div className="relative flex min-h-0 w-full flex-1 items-center justify-center [container-type:size]">
        <ArenaStage
          config={config}
          contestants={stageContestants}
          allContestants={activeContestants}
          gameState={gameState}
          resetSignal={resetSignal}
          recordToggleSignal={recordToggleSignal}
          countdownValue={countdownValue}
          lastElimination={lastElimination}
          remainingCount={remainingCount}
          winnerInfo={winnerInfo}
          tournamentInfo={tournamentInfo}
          groupQualifiers={groupQualifiers}
          onRemainingChange={setRemainingCount}
          onElimination={setLastElimination}
          onWinner={(info) => {
            setWinnerInfo(info);
            setGameState('WINNER');
            const key = `${info.contestant.shortCode}:${info.contestant.name}`;
            setHallOfFame((prev) => {
              const existing = prev.find((e) => e.key === key);
              const nextList = existing
                ? prev.map((e) =>
                    e.key === key
                      ? {
                          ...e,
                          wins: e.wins + 1,
                          badgeDataUrl: info.contestant.badgeDataUrl,
                          lastWinAt: Date.now(),
                        }
                      : e
                  )
                : [
                    ...prev,
                    {
                      key,
                      name: info.contestant.name,
                      shortCode: info.contestant.shortCode,
                      badgeDataUrl: info.contestant.badgeDataUrl,
                      primaryColor: info.contestant.primaryColor,
                      wins: 1,
                      lastWinAt: Date.now(),
                    },
                  ];
              return [...nextList].sort((a, b) => b.wins - a.wins || b.lastWinAt - a.lastWinAt);
            });
          }}
          onGroupComplete={handleGroupComplete}
          onNextTournamentRound={handleNextTournamentRound}
          onRecordingChange={setIsRecording}
          onPlayAgain={handlePlayAgain}
          onBackToMenu={handleReset}
          onStartFromIdle={handleStartOrPause}
          onSkipCountdown={handleSkipCountdown}
          onQuickSelectPreset={handleSelectPreset}
          onQuickSetPrediction={handleSetPrediction}
        />
      </div>

      {/* Avviso temporaneo modalità registrazione pulita */}
      {cleanMode && cleanHintVisible && (
        <div className="pointer-events-none fixed top-5 left-1/2 z-50 -translate-x-1/2 rounded-full border border-white/15 bg-slate-950/85 px-4 py-1.5 text-xs font-semibold text-slate-200 backdrop-blur-md">
          Modalità Pulita · Premi H per mostrare i controlli · R per registrare
        </div>
      )}

      {/* Pannello laterale controlli */}
      <CreatorDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        config={config}
        contestants={poolContestants}
        activeCount={activeContestants.length}
        hallOfFame={hallOfFame}
        isRecording={isRecording}
        customCount={customLogos.length}
        onToggleRecord={handleToggleRecord}
        onUpdateConfig={handleUpdateConfig}
        onSelectPreset={handleSelectPreset}
        onToggleLeague={handleToggleLeague}
        onToggleFavorite={handleToggleFavorite}
        onClearFavorites={handleClearFavorites}
        onToggleExcluded={handleToggleExcluded}
        onSelectAllContestants={handleSelectAllContestants}
        onSetPrediction={handleSetPrediction}
        onSetArenaTheme={handleSetArenaTheme}
        onClearHallOfFame={handleClearHallOfFame}
        onUploadLogos={handleUploadLogos}
        onClearCustomLogos={handleClearCustomLogos}
        onResetPhysicsDefaults={handleResetPhysicsDefaults}
      />
    </main>
  );
}
