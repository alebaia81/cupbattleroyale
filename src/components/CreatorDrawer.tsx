import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  CircleDot,
  Disc3,
  Gauge,
  Minimize2,
  Palette,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Search,
  Sparkles,
  Square,
  Star,
  Target,
  Trash2,
  Trophy,
  Upload,
  Video,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { ARENA_THEMES, LEAGUE_META, PRESET_META } from '../data/presets';
import {
  ArenaThemeId,
  GameState,
  HallOfFameEntry,
  LeagueId,
  PresetPackId,
  RenderedContestant,
  SimulationConfig,
} from '../types/arena';
import { getEffectiveBallRadius } from './ArenaStage';

interface CreatorDrawerProps {
  open: boolean;
  onClose: () => void;
  config: SimulationConfig;
  contestants: RenderedContestant[];
  activeCount: number;
  hallOfFame: HallOfFameEntry[];
  gameState: GameState;
  muted: boolean;
  isRecording: boolean;
  customCount: number;
  onToggleMute: () => void;
  onToggleRecord: () => void;
  onStartOrPause: () => void;
  onReset: () => void;
  onUpdateConfig: (patch: Partial<SimulationConfig>) => void;
  onSelectPreset: (pack: Exclude<PresetPackId, 'custom'>) => void;
  onToggleLeague: (leagueId: LeagueId) => void;
  onToggleFavorite: (id: string) => void;
  onClearFavorites: () => void;
  onToggleExcluded: (id: string) => void;
  onSelectAllContestants: () => void;
  onSetPrediction: (id: string | null) => void;
  onSetArenaTheme: (theme: ArenaThemeId) => void;
  onClearHallOfFame: () => void;
  onUploadLogos: (files: FileList) => void;
  onClearCustomLogos: () => void;
  onResetPhysicsDefaults: () => void;
}

export const CreatorDrawer: React.FC<CreatorDrawerProps> = ({
  open,
  onClose,
  config,
  contestants,
  activeCount,
  hallOfFame,
  gameState,
  muted,
  isRecording,
  customCount,
  onToggleMute,
  onToggleRecord,
  onStartOrPause,
  onReset,
  onUpdateConfig,
  onSelectPreset,
  onToggleLeague,
  onToggleFavorite,
  onClearFavorites,
  onToggleExcluded,
  onSelectAllContestants,
  onSetPrediction,
  onSetArenaTheme,
  onClearHallOfFame,
  onUploadLogos,
  onClearCustomLogos,
  onResetPhysicsDefaults,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [showLogoPreview, setShowLogoPreview] = useState(false);
  const [gridActionMode, setGridActionMode] = useState<'select' | 'favorite' | 'predict'>('select');
  const [showHallOfFame, setShowHallOfFame] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const effectiveRadius = getEffectiveBallRadius(config.ballRadius, activeCount);

  const filteredContestants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return contestants;
    return contestants.filter(
      (c) => c.name.toLowerCase().includes(q) || c.shortCode.toLowerCase().includes(q)
    );
  }, [contestants, searchQuery]);

  if (!open) return null;

  const isRunningOrCountdown = gameState === 'RUNNING' || gameState === 'COUNTDOWN';
  const favoriteSet = new Set(config.favoriteIds);
  const excludedSet = new Set(config.excludedIds);
  const predictedContestant = config.predictionId
    ? contestants.find((c) => c.id === config.predictionId) ?? null
    : null;

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      {/* Sfondo scuro */}
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Pannello laterale */}
      <aside
        aria-label="Controlli Arena"
        className="relative z-50 flex h-full w-full max-w-[390px] flex-col border-l border-slate-800 bg-[#0B1120] text-slate-100 shadow-2xl"
      >
        {/* Intestazione */}
        <div className="flex items-center justify-between border-b border-slate-800/90 px-5 py-4">
          <div>
            <h2 className="text-base font-bold tracking-tight text-white">Controlli Arena</h2>
            <p className="text-xs text-slate-400">H = Modalità pulita · R = Registra video</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleMute}
              title={muted ? 'Attiva Audio' : 'Disattiva Audio'}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900 text-slate-300 transition hover:border-slate-600 hover:text-white focus-visible:outline-2 focus-visible:outline-cyan-400"
            >
              {muted ? (
                <VolumeX className="h-4 w-4 text-rose-400" />
              ) : (
                <Volume2 className="h-4 w-4 text-cyan-400" />
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Chiudi impostazioni"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900 text-slate-300 transition hover:border-slate-600 hover:text-white focus-visible:outline-2 focus-visible:outline-cyan-400"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Contenuto scorrevole */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {/* Controlli Riproduzione & Registrazione */}
          <section className="space-y-2.5">
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={onStartOrPause}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-cyan-400 ${
                  isRunningOrCountdown
                    ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                    : 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
                }`}
              >
                {isRunningOrCountdown ? (
                  <>
                    <Pause className="h-4 w-4 fill-current" />
                    Pausa
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 fill-current" />
                    {gameState === 'PAUSED'
                      ? 'Riprendi'
                      : gameState === 'WINNER'
                        ? 'Rigioca'
                        : 'Avvia'}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onReset}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-slate-600 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-cyan-400"
              >
                <RotateCcw className="h-4 w-4" />
                Reset
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleRecord}
              className={`flex w-full items-center justify-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-bold tracking-wide uppercase transition ${
                isRecording
                  ? 'border-rose-400/70 bg-rose-500/20 text-rose-200 hover:bg-rose-500/30'
                  : 'border-slate-700/80 bg-slate-900/80 text-slate-200 hover:border-rose-400/50 hover:text-rose-200'
              }`}
            >
              {isRecording ? (
                <>
                  <Square className="h-3.5 w-3.5 fill-rose-400 text-rose-400" />
                  Ferma e Scarica Clip 9:16
                </>
              ) : (
                <>
                  <Video className="h-4 w-4 text-rose-400" />
                  Registra Clip 9:16 con Audio
                </>
              )}
            </button>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 px-3.5 py-2.5">
              <span className="text-sm font-medium text-slate-200">Conto alla rovescia 3-2-1</span>
              <input
                type="checkbox"
                checked={config.countdownEnabled}
                onChange={(e) => onUpdateConfig({ countdownEnabled: e.target.checked })}
                className="h-4 w-4 accent-cyan-400"
              />
            </label>

            {/* Velocità Simulazione 1x / 1.5x / 2x */}
            <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 px-3.5 py-2">
              <span className="flex items-center gap-2 text-sm font-medium text-slate-200">
                <Gauge className="h-4 w-4 text-cyan-400" />
                Velocità
              </span>
              <div className="flex gap-1 rounded-lg bg-slate-950 p-1">
                {([1, 1.5, 2] as const).map((mult) => {
                  const active = config.simSpeedMultiplier === mult;
                  return (
                    <button
                      key={mult}
                      type="button"
                      onClick={() => onUpdateConfig({ simSpeedMultiplier: mult })}
                      className={`rounded-md px-2.5 py-1 font-mono text-xs font-bold transition ${
                        active
                          ? 'bg-cyan-400 text-slate-950'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {mult}x
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          <hr className="border-slate-800/80" />

          {/* Modalità Speciali */}
          <section className="space-y-2">
            <h3 className="text-xs font-bold tracking-wider text-slate-400 uppercase">
              Modalità Speciali
            </h3>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 px-3.5 py-2.5">
              <div className="flex items-center gap-2.5 pr-2">
                <Zap className="h-4 w-4 shrink-0 text-amber-400" />
                <div>
                  <span className="block text-sm font-medium text-slate-200">
                    Sudden Death Finale
                  </span>
                  <span className="block text-[11px] text-slate-400">
                    Accelera e inverte l&apos;anello nel finale
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={config.suddenDeathEnabled}
                onChange={(e) => onUpdateConfig({ suddenDeathEnabled: e.target.checked })}
                className="h-4 w-4 accent-amber-400"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 px-3.5 py-2.5">
              <div className="flex items-center gap-2.5 pr-2">
                <Minimize2 className="h-4 w-4 shrink-0 text-cyan-400" />
                <div>
                  <span className="block text-sm font-medium text-slate-200">
                    Anello che si Restringe
                  </span>
                  <span className="block text-[11px] text-slate-400">
                    Il diametro si riduce progressivamente
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={config.shrinkingRingEnabled}
                onChange={(e) => onUpdateConfig({ shrinkingRingEnabled: e.target.checked })}
                className="h-4 w-4 accent-cyan-400"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 px-3.5 py-2.5">
              <div className="flex items-center gap-2.5 pr-2">
                <CircleDot className="h-4 w-4 shrink-0 text-fuchsia-400" />
                <div>
                  <span className="block text-sm font-medium text-slate-200">Doppio Anello</span>
                  <span className="block text-[11px] text-slate-400">
                    Secondo anello interno controrotante
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={config.doubleRingEnabled}
                onChange={(e) => onUpdateConfig({ doubleRingEnabled: e.target.checked })}
                className="h-4 w-4 accent-fuchsia-400"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 px-3.5 py-2.5">
              <div className="flex items-center gap-2.5 pr-2">
                <Radio className="h-4 w-4 shrink-0 text-yellow-300" />
                <div>
                  <span className="block text-sm font-medium text-slate-200">
                    Onda d&apos;Urto (Shockwave)
                  </span>
                  <span className="block text-[11px] text-slate-400">
                    Impulso esplosivo dal centro ogni 15 KO
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={config.shockwaveEnabled}
                onChange={(e) => onUpdateConfig({ shockwaveEnabled: e.target.checked })}
                className="h-4 w-4 accent-yellow-400"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 px-3.5 py-2.5">
              <div className="flex items-center gap-2.5 pr-2">
                <Disc3 className="h-4 w-4 shrink-0 text-sky-400" />
                <div>
                  <span className="block text-sm font-medium text-slate-200">
                    Modalità Flipper (Bumper)
                  </span>
                  <span className="block text-[11px] text-slate-400">
                    3 bumper elastici rimbalzano i loghi al centro
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={config.pinballBumpersEnabled}
                onChange={(e) => onUpdateConfig({ pinballBumpersEnabled: e.target.checked })}
                className="h-4 w-4 accent-sky-400"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 px-3.5 py-2.5">
              <div className="flex items-center gap-2.5 pr-2">
                <Sparkles className="h-4 w-4 shrink-0 text-emerald-400" />
                <div>
                  <span className="block text-sm font-medium text-slate-200">
                    Slow-Motion Finale
                  </span>
                  <span className="block text-[11px] text-slate-400">
                    Rallenta l&apos;azione nel Match Point 1v1
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={config.slowMoFinaleEnabled}
                onChange={(e) => onUpdateConfig({ slowMoFinaleEnabled: e.target.checked })}
                className="h-4 w-4 accent-emerald-400"
              />
            </label>
          </section>

          <hr className="border-slate-800/80" />

          {/* Temi Visivi Arena */}
          <section className="space-y-2.5">
            <h3 className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-slate-400 uppercase">
              <Palette className="h-3.5 w-3.5 text-cyan-400" />
              Tema Visivo Arena
            </h3>
            <div className="grid grid-cols-2 gap-1.5">
              {(Object.keys(ARENA_THEMES) as ArenaThemeId[]).map((themeId) => {
                const theme = ARENA_THEMES[themeId];
                const active = config.arenaTheme === themeId;
                return (
                  <button
                    key={themeId}
                    type="button"
                    onClick={() => onSetArenaTheme(themeId)}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                      active
                        ? 'border-cyan-400/70 bg-slate-800 text-white'
                        : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700 hover:text-white'
                    }`}
                  >
                    <span
                      className="h-3 w-3 shrink-0 rounded-full ring-1 ring-white/30"
                      style={{ backgroundColor: theme.swatch }}
                    />
                    <span className="truncate">{theme.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <hr className="border-slate-800/80" />

          {/* Albo d'Oro */}
          <section className="space-y-2.5">
            <button
              type="button"
              onClick={() => setShowHallOfFame((v) => !v)}
              className="flex w-full items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 px-3.5 py-2.5 text-xs font-bold tracking-wider text-slate-200 uppercase transition hover:border-amber-400/50"
            >
              <span className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-[#FACC15]" />
                Albo d&apos;Oro ({hallOfFame.length})
              </span>
              {showHallOfFame ? (
                <ChevronUp className="h-4 w-4 text-slate-400" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-400" />
              )}
            </button>

            {showHallOfFame && (
              <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/75 p-2.5">
                {hallOfFame.length === 0 ? (
                  <p className="py-3 text-center text-xs text-slate-400">
                    Nessun vincitore registrato finora. Completa una battaglia!
                  </p>
                ) : (
                  <>
                    <div className="flex items-center justify-between px-1">
                      <span className="text-[11px] text-slate-400">Vittorie salvate</span>
                      <button
                        type="button"
                        onClick={onClearHallOfFame}
                        className="text-[11px] font-semibold text-rose-400 hover:text-rose-300"
                      >
                        Azzera Classifica
                      </button>
                    </div>
                    <div className="max-h-48 space-y-1.5 overflow-y-auto pr-0.5">
                      {hallOfFame.map((entry, idx) => (
                        <div
                          key={entry.key}
                          className="flex items-center justify-between rounded-lg bg-slate-900/80 px-2.5 py-1.5"
                        >
                          <div className="flex min-w-0 items-center gap-2">
                            <span className="w-5 text-center font-mono text-[11px] font-bold text-slate-400">
                              {idx + 1}.
                            </span>
                            <img
                              src={entry.badgeDataUrl}
                              alt={entry.name}
                              className="h-6 w-6 shrink-0 rounded-full"
                            />
                            <span className="truncate text-xs font-semibold text-white">
                              {entry.name}
                            </span>
                          </div>
                          <span className="ml-2 shrink-0 rounded-md bg-amber-400/15 px-2 py-0.5 font-mono text-[11px] font-bold text-[#FACC15] tabular-nums">
                            {entry.wins} {entry.wins === 1 ? 'titolo' : 'titoli'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}
          </section>

          <hr className="border-slate-800/80" />

          {/* Titolo & Etichette */}
          <section className="space-y-3">
            <h3 className="text-xs font-bold tracking-wider text-slate-400 uppercase">
              Testo Titolo & Contatore
            </h3>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-400">
                  Titolo Bianco
                </label>
                <input
                  type="text"
                  value={config.titlePrefix}
                  onChange={(e) => onUpdateConfig({ titlePrefix: e.target.value })}
                  placeholder="QUALE SQUADRA"
                  className="w-full rounded-lg border border-slate-700/80 bg-slate-900 px-3 py-2 text-sm font-semibold text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-amber-300/90">
                  Testo Oro
                </label>
                <input
                  type="text"
                  value={config.titleHighlight}
                  onChange={(e) => onUpdateConfig({ titleHighlight: e.target.value })}
                  placeholder="VINCERÀ?"
                  className="w-full rounded-lg border border-slate-700/80 bg-slate-900 px-3 py-2 text-sm font-semibold text-[#FACC15] placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-400">
                Etichetta Contatore
              </label>
              <input
                type="text"
                value={config.counterLabel}
                onChange={(e) => onUpdateConfig({ counterLabel: e.target.value })}
                placeholder="SQUADRE RIMASTE"
                className="w-full rounded-lg border border-slate-700/80 bg-slate-900 px-3 py-2 text-sm font-semibold text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>
          </section>

          <hr className="border-slate-800/80" />

          {/* Gestione Squadre & Campionati */}
          <section className="space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold tracking-wider text-slate-400 uppercase">
                Campionati & Partecipanti
              </h3>
              <span className="font-mono text-xs font-bold text-cyan-300 tabular-nums">
                {activeCount}
                {activeCount < contestants.length ? `/${contestants.length}` : ''} sfere
              </span>
            </div>

            {/* Selettore Pacchetti / Campionati */}
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-900 p-1.5">
              {(Object.keys(PRESET_META) as Array<Exclude<PresetPackId, 'custom'>>).map(
                (packId) => {
                  const active = config.presetPack === packId;
                  return (
                    <button
                      key={packId}
                      type="button"
                      onClick={() => onSelectPreset(packId)}
                      className={`truncate rounded-lg px-2.5 py-2 text-xs font-semibold whitespace-nowrap transition ${
                        active
                          ? 'bg-cyan-400 text-slate-950 shadow-sm'
                          : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                      }`}
                    >
                      {PRESET_META[packId].label}
                    </button>
                  );
                }
              )}
            </div>

            {/* Combinazione Campionati per Duello Leghe */}
            {config.presetPack === 'duel' && (
              <div className="space-y-2 rounded-xl border border-cyan-500/30 bg-slate-900/80 p-3">
                <p className="text-[11px] font-semibold tracking-wide text-cyan-300 uppercase">
                  Seleziona i campionati da sfidare
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {LEAGUE_META.map((league) => {
                    const checked = config.selectedLeagues.includes(league.id);
                    return (
                      <button
                        key={league.id}
                        type="button"
                        onClick={() => onToggleLeague(league.id)}
                        className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                          checked
                            ? 'border-cyan-400/70 bg-cyan-400/15 text-cyan-200'
                            : 'border-slate-700/80 bg-slate-950/60 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                        }`}
                      >
                        <span className="truncate">{league.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Numero Partecipanti */}
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-300">Numero Partecipanti</span>
                <span className="font-mono text-slate-400 tabular-nums">10 – 150</span>
              </div>
              <input
                type="range"
                min={10}
                max={150}
                step={1}
                value={config.contestantCount}
                onChange={(e) => onUpdateConfig({ contestantCount: Number(e.target.value) })}
                className="w-full"
              />
            </div>

            {/* Caricamento Loghi Personalizzati */}
            <div className="space-y-2">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    onUploadLogos(e.target.files);
                    e.target.value = '';
                  }
                }}
                className="hidden"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-dashed border-slate-600 bg-slate-900/70 px-3 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-cyan-400 hover:text-cyan-200"
                >
                  <Upload className="h-4 w-4 text-cyan-400" />
                  Carica Loghi Reali (PNG/SVG/JPG)
                </button>
                {customCount > 0 && (
                  <button
                    type="button"
                    onClick={onClearCustomLogos}
                    title="Rimuovi loghi personalizzati"
                    className="flex items-center justify-center rounded-xl border border-slate-700 bg-slate-900 px-3 text-rose-400 transition hover:border-rose-500/50 hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
              {config.presetPack === 'custom' && customCount > 0 && (
                <p className="text-xs text-cyan-300/90">
                  In uso {customCount} {customCount === 1 ? 'logo caricato' : 'loghi caricati'}
                  {config.contestantCount > customCount
                    ? ` (ripetuti fino a ${config.contestantCount})`
                    : ''}
                </p>
              )}

              {/* Anteprima Loghi, Selezione Manuale, Tifa & Pronostico */}
              {predictedContestant && (
                <div className="flex items-center justify-between rounded-xl border border-emerald-500/40 bg-emerald-500/12 px-3 py-1.5 text-xs">
                  <div className="flex min-w-0 items-center gap-2">
                    <Target className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    <span className="truncate font-semibold text-emerald-200">
                      Pronostico: {predictedContestant.name}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSetPrediction(null)}
                    className="ml-2 shrink-0 text-[11px] font-bold text-emerald-300 hover:text-white"
                  >
                    Annulla
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowLogoPreview((v) => !v)}
                className="flex w-full items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 px-3.5 py-2 text-xs font-semibold text-slate-300 transition hover:border-slate-700 hover:text-white"
              >
                <span className="flex items-center gap-1.5">
                  <Star
                    className={`h-3.5 w-3.5 ${
                      config.favoriteIds.length > 0
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-400'
                    }`}
                  />
                  Seleziona, Tifa & Pronostico ({activeCount}/{contestants.length})
                </span>
                {showLogoPreview ? (
                  <ChevronUp className="h-4 w-4 text-slate-400" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                )}
              </button>

              {showLogoPreview && (
                <div className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-950/75 p-2.5">
                  {/* Selettore Modalità Tocco nella Griglia */}
                  <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-900 p-1">
                    <button
                      type="button"
                      onClick={() => setGridActionMode('select')}
                      className={`flex items-center justify-center gap-1 rounded-md py-1 text-[11px] font-bold transition ${
                        gridActionMode === 'select'
                          ? 'bg-cyan-400 text-slate-950'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <Check className="h-3 w-3" />
                      Seleziona
                    </button>
                    <button
                      type="button"
                      onClick={() => setGridActionMode('favorite')}
                      className={`flex items-center justify-center gap-1 rounded-md py-1 text-[11px] font-bold transition ${
                        gridActionMode === 'favorite'
                          ? 'bg-amber-400 text-slate-950'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <Star className="h-3 w-3" />
                      Tifa ({config.favoriteIds.length}/5)
                    </button>
                    <button
                      type="button"
                      onClick={() => setGridActionMode('predict')}
                      className={`flex items-center justify-center gap-1 rounded-md py-1 text-[11px] font-bold transition ${
                        gridActionMode === 'predict'
                          ? 'bg-emerald-400 text-slate-950'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <Target className="h-3 w-3" />
                      Pronostico
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Cerca squadra..."
                        className="w-full rounded-lg border border-slate-800 bg-slate-900 py-1.5 pr-2.5 pl-8 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                      />
                    </div>
                    {gridActionMode === 'select' && config.excludedIds.length > 0 && (
                      <button
                        type="button"
                        onClick={onSelectAllContestants}
                        className="shrink-0 rounded-lg border border-slate-700 px-2 py-1.5 text-[11px] font-semibold text-cyan-300 hover:border-cyan-400/60"
                      >
                        Tutte
                      </button>
                    )}
                    {gridActionMode === 'favorite' && config.favoriteIds.length > 0 && (
                      <button
                        type="button"
                        onClick={onClearFavorites}
                        className="shrink-0 rounded-lg border border-slate-700 px-2 py-1.5 text-[11px] font-semibold text-amber-300 hover:border-amber-400/60"
                      >
                        Svuota
                      </button>
                    )}
                  </div>

                  <p className="text-[10px] text-slate-400">
                    {gridActionMode === 'select'
                      ? 'Tocca per includere o escludere squadre dal torneo (min 2).'
                      : gridActionMode === 'favorite'
                        ? 'Tocca una squadra (max 5) per darle un’aura dorata.'
                        : 'Scegli chi vincerà prima del 3-2-1 per il verdetto finale.'}
                  </p>

                  <div className="grid max-h-56 grid-cols-4 gap-1.5 overflow-y-auto pr-0.5">
                    {filteredContestants.map((c) => {
                      const isExcluded = excludedSet.has(c.id);
                      const isFav = favoriteSet.has(c.id);
                      const isPick = config.predictionId === c.id;

                      const handleCardClick = () => {
                        if (gridActionMode === 'select') {
                          onToggleExcluded(c.id);
                        } else if (gridActionMode === 'favorite') {
                          onToggleFavorite(c.id);
                        } else {
                          onSetPrediction(c.id);
                        }
                      };

                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={handleCardClick}
                          className={`relative flex flex-col items-center gap-1 rounded-lg border p-1.5 text-center transition ${
                            isExcluded
                              ? 'border-slate-800/60 bg-slate-950/50 opacity-35 hover:opacity-70'
                              : isPick
                                ? 'border-emerald-400 bg-emerald-400/15 shadow-[0_0_12px_rgba(52,211,153,0.28)]'
                                : isFav
                                  ? 'border-amber-400 bg-amber-400/15 shadow-[0_0_12px_rgba(250,204,21,0.25)]'
                                  : 'border-transparent bg-slate-900/70 hover:border-slate-700'
                          }`}
                          title={c.name}
                        >
                          {isPick && !isExcluded && (
                            <Target className="absolute top-1 right-1 h-2.5 w-2.5 text-emerald-400" />
                          )}
                          {!isPick && isFav && !isExcluded && (
                            <Star className="absolute top-1 right-1 h-2.5 w-2.5 fill-amber-400 text-amber-400" />
                          )}
                          {!isExcluded && gridActionMode === 'select' && (
                            <Check className="absolute top-1 left-1 h-2.5 w-2.5 text-cyan-400" />
                          )}
                          <img
                            src={c.badgeDataUrl}
                            alt={c.name}
                            className="h-9 w-9 rounded-full"
                          />
                          <span className="w-full truncate text-[10px] font-medium text-slate-300">
                            {c.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </section>

          <hr className="border-slate-800/80" />

          {/* Parametri Fisica */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold tracking-wider text-slate-400 uppercase">
                Fisica & Arena
              </h3>
              <button
                type="button"
                onClick={onResetPhysicsDefaults}
                className="text-xs font-semibold text-cyan-400 transition hover:text-cyan-300"
              >
                Ripristina Default
              </button>
            </div>

            {/* Velocità Anello */}
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-300">Velocità Rotazione Anello</span>
                <span className="font-mono text-slate-200 tabular-nums">
                  {config.ringSpeed.toFixed(2)} rad/s
                </span>
              </div>
              <input
                type="range"
                min={-4.5}
                max={4.5}
                step={0.1}
                value={config.ringSpeed}
                onChange={(e) => onUpdateConfig({ ringSpeed: Number(e.target.value) })}
                className="w-full"
              />
            </div>

            {/* Ampiezza Apertura */}
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-300">Ampiezza Apertura</span>
                <span className="font-mono text-slate-200 tabular-nums">{config.gapDegrees}°</span>
              </div>
              <input
                type="range"
                min={15}
                max={120}
                step={1}
                value={config.gapDegrees}
                onChange={(e) => onUpdateConfig({ gapDegrees: Number(e.target.value) })}
                className="w-full"
              />
            </div>

            {/* Gravità */}
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-300">Forza di Gravità</span>
                <span className="font-mono text-slate-200 tabular-nums">
                  {config.gravity.toFixed(2)}g
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={2}
                step={0.05}
                value={config.gravity}
                onChange={(e) => onUpdateConfig({ gravity: Number(e.target.value) })}
                className="w-full"
              />
            </div>

            {/* Rimbalzo */}
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-300">Rimbalzo (Restituzione)</span>
                <span className="font-mono text-slate-200 tabular-nums">
                  {config.restitution.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={0.6}
                max={1.12}
                step={0.01}
                value={config.restitution}
                onChange={(e) => onUpdateConfig({ restitution: Number(e.target.value) })}
                className="w-full"
              />
            </div>

            {/* Dimensione Sfere */}
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-300">Dimensione Sfere</span>
                <span className="font-mono text-slate-200 tabular-nums">
                  {effectiveRadius}px
                  {effectiveRadius < config.ballRadius ? ' (auto)' : ''}
                </span>
              </div>
              <input
                type="range"
                min={12}
                max={42}
                step={1}
                value={config.ballRadius}
                onChange={(e) => onUpdateConfig({ ballRadius: Number(e.target.value) })}
                className="w-full"
              />
            </div>
          </section>
        </div>
      </aside>
    </div>
  );
};
