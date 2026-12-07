export type GameState = 'IDLE' | 'COUNTDOWN' | 'RUNNING' | 'PAUSED' | 'ROUND_END' | 'WINNER';

export type PacePresetId = 'classic' | 'chaos' | 'blitz';

export type LeagueId =
  | 'seriea'
  | 'premier'
  | 'liga'
  | 'bundesliga'
  | 'ligue1'
  | 'eredivisie'
  | 'scottish';

export type PresetPackId =
  | 'top5'
  | 'champions32'
  | 'seriea'
  | 'premier'
  | 'liga'
  | 'bundesliga'
  | 'ligue1'
  | 'eredivisie'
  | 'scottish'
  | 'duel'
  | 'countries'
  | 'tech'
  | 'custom';

export type ArenaThemeId = 'neon' | 'champions' | 'inferno' | 'emerald';

export type EmblemPattern =
  | 'stripes'
  | 'halves'
  | 'sash'
  | 'hoops'
  | 'chevron'
  | 'quarters'
  | 'cross'
  | 'centerRing';

export interface ContestantDef {
  id: string;
  name: string;
  shortCode: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  pattern: EmblemPattern;
  category?: 'club' | 'country' | 'brand';
  imageUrl?: string;
}

export interface RenderedContestant extends ContestantDef {
  badgeCanvas: HTMLCanvasElement;
  badgeDataUrl: string;
}

export interface SimulationConfig {
  titlePrefix: string;
  titleHighlight: string;
  counterLabel: string;
  contestantCount: number;
  presetPack: PresetPackId;
  selectedLeagues: LeagueId[];
  favoriteIds: string[];
  excludedIds: string[];
  predictionId: string | null;
  ringSpeed: number;
  gapDegrees: number;
  gravity: number;
  restitution: number;
  ballRadius: number;
  simSpeedMultiplier: 1 | 1.5 | 2;
  arenaTheme: ArenaThemeId;
  countdownEnabled: boolean;
  suddenDeathEnabled: boolean;
  shrinkingRingEnabled: boolean;
  doubleRingEnabled: boolean;
  shockwaveEnabled: boolean;
  pinballBumpersEnabled: boolean;
  slowMoFinaleEnabled: boolean;
  tournamentModeEnabled: boolean;
}

export interface StageBanner {
  id: string;
  label: string;
  sublabel?: string;
  accent: 'cyan' | 'amber' | 'rose';
}

export interface RankingEntry {
  rank: number;
  contestant: RenderedContestant;
  timeSec: number;
}

export interface TournamentBannerInfo {
  stage: 'GROUP' | 'FINAL';
  roundLabel: string;
  targetSurvivors: number;
  isLastGroup: boolean;
  nextRoundLabel: string;
}

export interface EliminationEvent {
  id: string;
  contestant: RenderedContestant;
  remaining: number;
  timestamp: number;
}

export interface PodiumEntry {
  rank: 1 | 2 | 3;
  contestant: RenderedContestant;
  timeSec: number;
}

export interface PredictionResult {
  contestant: RenderedContestant;
  rank: number;
  total: number;
  timeSec: number;
  isCorrect: boolean;
}

export interface WinnerInfo {
  contestant: RenderedContestant;
  totalContestants: number;
  durationSeconds: number;
  podium: PodiumEntry[];
  fullRanking: RankingEntry[];
  predictionResult?: PredictionResult | null;
}

export interface HallOfFameEntry {
  key: string;
  name: string;
  shortCode: string;
  badgeDataUrl: string;
  primaryColor: string;
  wins: number;
  lastWinAt: number;
}
