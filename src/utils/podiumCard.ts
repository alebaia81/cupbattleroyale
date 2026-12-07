import { ARENA_THEMES } from '../data/presets';
import {
  EliminationEvent,
  GameState,
  SimulationConfig,
  StageBanner,
  TournamentBannerInfo,
  WinnerInfo,
} from '../types/arena';

function drawRoundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export interface HudCompositeState {
  config: SimulationConfig;
  gameState: GameState;
  remainingCount: number;
  countdownValue: string | null;
  lastElimination: EliminationEvent | null;
  winnerInfo: WinnerInfo | null;
  activeBanner?: StageBanner | null;
  tournamentInfo?: TournamentBannerInfo | null;
}

/**
 * Draws the HTML HUD overlays (Title, Counter, Countdown, Elimination Ticker, Winner Podium)
 * directly onto a 540x960-scaled recording canvas so exported 9:16 videos include everything.
 */
export function drawRecordingHud(
  ctx: CanvasRenderingContext2D,
  hud: HudCompositeState,
  stageW = 540,
  stageH = 960
): void {
  const {
    config,
    gameState,
    remainingCount,
    countdownValue,
    lastElimination,
    winnerInfo,
    activeBanner,
    tournamentInfo,
  } = hud;

  // 1. Top Title & Counter
  const titlePrefix = config.titlePrefix.trim();
  const titleHighlight = config.titleHighlight.trim();
  const fullTitle = `${titlePrefix}${titlePrefix && titleHighlight ? ' ' : ''}${titleHighlight}`.toUpperCase();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.font = '900 40px "Barlow Condensed", "Plus Jakarta Sans", sans-serif';

  // Wrap into up to 2 lines cleanly if wide
  const maxTextW = stageW - 44;
  if (ctx.measureText(fullTitle).width <= maxTextW) {
    const prefixUpper = titlePrefix.toUpperCase();
    const highlightUpper = titleHighlight.toUpperCase();
    const prefixW = prefixUpper ? ctx.measureText(prefixUpper + ' ').width : 0;
    const highlightW = highlightUpper ? ctx.measureText(highlightUpper).width : 0;
    const totalW = prefixW + highlightW;
    let cursorX = stageW / 2 - totalW / 2;

    ctx.textAlign = 'left';
    ctx.shadowColor = 'rgba(0,0,0,0.8)';
    ctx.shadowBlur = 12;
    if (prefixUpper) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(prefixUpper + ' ', cursorX, 24);
      cursorX += prefixW;
    }
    if (highlightUpper) {
      ctx.fillStyle = '#FACC15';
      ctx.fillText(highlightUpper, cursorX, 24);
    }
  } else {
    ctx.shadowColor = 'rgba(0,0,0,0.8)';
    ctx.shadowBlur = 12;
    if (titlePrefix) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(titlePrefix.toUpperCase(), stageW / 2, 18);
    }
    if (titleHighlight) {
      ctx.fillStyle = '#FACC15';
      ctx.fillText(titleHighlight.toUpperCase(), stageW / 2, 58);
    }
  }

  const theme = ARENA_THEMES[config.arenaTheme] ?? ARENA_THEMES.neon;
  // Counter label & number
  const counterTopY = ctx.measureText(fullTitle).width <= maxTextW ? 76 : 104;
  ctx.textAlign = 'center';
  ctx.shadowBlur = 0;
  ctx.font = '800 12px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = theme.counterHex;
  ctx.fillText((config.counterLabel || 'SQUADRE RIMASTE').toUpperCase(), stageW / 2, counterTopY);

  ctx.font = '900 62px "Barlow Condensed", "Plus Jakarta Sans", sans-serif';
  ctx.shadowColor = `rgba(${theme.ringRgb[0]}, ${theme.ringRgb[1]}, ${theme.ringRgb[2]}, 0.35)`;
  ctx.shadowBlur = 16;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(String(remainingCount), stageW / 2, counterTopY + 14);

  // Optional tournament round pill
  if (tournamentInfo) {
    const label = tournamentInfo.roundLabel.toUpperCase();
    ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
    const pillW = Math.min(stageW - 60, ctx.measureText(label).width + 26);
    const pillX = stageW / 2 - pillW / 2;
    const pillY = counterTopY + 80;
    ctx.shadowBlur = 0;
    drawRoundRectPath(ctx, pillX, pillY, pillW, 24, 12);
    ctx.fillStyle =
      tournamentInfo.stage === 'FINAL'
        ? 'rgba(250, 204, 21, 0.22)'
        : 'rgba(34, 211, 238, 0.18)';
    ctx.fill();
    ctx.strokeStyle =
      tournamentInfo.stage === 'FINAL'
        ? 'rgba(250, 204, 21, 0.65)'
        : 'rgba(34, 211, 238, 0.5)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = tournamentInfo.stage === 'FINAL' ? '#FEF08A' : '#A5F3FC';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, stageW / 2, pillY + 12.5);
  }
  ctx.restore();

  // 1b. Dynamic in-game milestone banner (TOP 10, SUDDEN DEATH, FINALE 1v1)
  if (activeBanner && gameState === 'RUNNING') {
    ctx.save();
    const accentBg =
      activeBanner.accent === 'rose'
        ? 'rgba(225, 29, 72, 0.92)'
        : activeBanner.accent === 'amber'
          ? 'rgba(217, 119, 6, 0.92)'
          : 'rgba(8, 145, 178, 0.92)';
    const boxW = Math.min(stageW - 48, 340);
    const boxH = activeBanner.sublabel ? 54 : 38;
    const boxX = stageW / 2 - boxW / 2;
    const boxY = 232;

    drawRoundRectPath(ctx, boxX, boxY, boxW, boxH, 18);
    ctx.fillStyle = accentBg;
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 18;
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 18px "Barlow Condensed", "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      activeBanner.label.toUpperCase(),
      stageW / 2,
      activeBanner.sublabel ? boxY + 18 : boxY + boxH / 2
    );
    if (activeBanner.sublabel) {
      ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.fillText(activeBanner.sublabel, stageW / 2, boxY + 38);
    }
    ctx.restore();
  }

  // 2. Countdown overlay
  if (gameState === 'COUNTDOWN' && countdownValue) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 126px "Barlow Condensed", "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#FACC15';
    ctx.shadowColor = 'rgba(250, 204, 21, 0.7)';
    ctx.shadowBlur = 28;
    ctx.fillText(countdownValue, stageW / 2, stageH / 2 + 24);
    ctx.restore();
  }

  // 3. Winner overlay
  if (gameState === 'WINNER' && winnerInfo) {
    ctx.save();
    ctx.fillStyle = 'rgba(2, 6, 23, 0.56)';
    ctx.fillRect(0, 0, stageW, stageH);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#FACC15';
    ctx.fillText('CAMPIONE', stageW / 2, 278);

    const badgeR = 66;
    const badgeY = 368;
    ctx.save();
    ctx.shadowColor = 'rgba(250, 204, 21, 0.65)';
    ctx.shadowBlur = 34;
    ctx.beginPath();
    ctx.arc(stageW / 2, badgeY, badgeR + 4, 0, Math.PI * 2);
    ctx.fillStyle = '#FACC15';
    ctx.fill();
    ctx.restore();

    ctx.drawImage(
      winnerInfo.contestant.badgeCanvas,
      stageW / 2 - badgeR,
      badgeY - badgeR,
      badgeR * 2,
      badgeR * 2
    );

    ctx.font = '900 44px "Barlow Condensed", "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(winnerInfo.contestant.name.toUpperCase(), stageW / 2, 466);

    ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#CBD5E1';
    ctx.fillText(
      `1° POSTO · SUPERATE ${winnerInfo.totalContestants - 1} · ${winnerInfo.durationSeconds}S`,
      stageW / 2,
      498
    );

    if (winnerInfo.podium.length > 1) {
      const boxW = 320;
      const boxX = stageW / 2 - boxW / 2;
      const boxY = 524;
      const rowH = 38;
      const boxH = 16 + winnerInfo.podium.length * rowH;

      drawRoundRectPath(ctx, boxX, boxY, boxW, boxH, 16);
      ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 1;
      ctx.stroke();

      winnerInfo.podium.forEach((entry, idx) => {
        const ry = boxY + 8 + idx * rowH;
        drawRoundRectPath(ctx, boxX + 8, ry + 2, boxW - 16, rowH - 4, 10);
        ctx.fillStyle = entry.rank === 1 ? 'rgba(250, 204, 21, 0.14)' : 'rgba(255,255,255,0.04)';
        ctx.fill();

        const rankColor =
          entry.rank === 1 ? '#FACC15' : entry.rank === 2 ? '#CBD5E1' : '#B45309';
        ctx.beginPath();
        ctx.arc(boxX + 26, ry + rowH / 2, 10, 0, Math.PI * 2);
        ctx.fillStyle = rankColor;
        ctx.fill();

        ctx.textAlign = 'center';
        ctx.font = '900 10px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = entry.rank === 3 ? '#FFFBEB' : '#020617';
        ctx.fillText(`${entry.rank}°`, boxX + 26, ry + rowH / 2 + 0.5);

        ctx.drawImage(entry.contestant.badgeCanvas, boxX + 44, ry + rowH / 2 - 11, 22, 22);

        ctx.textAlign = 'left';
        ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(entry.contestant.name, boxX + 74, ry + rowH / 2 + 0.5);

        ctx.textAlign = 'right';
        ctx.font = '700 11px "JetBrains Mono", monospace';
        ctx.fillStyle = '#94A3B8';
        ctx.fillText(`${entry.timeSec}s`, boxX + boxW - 18, ry + rowH / 2 + 0.5);
      });

      if (winnerInfo.predictionResult) {
        const pr = winnerInfo.predictionResult;
        const py = boxY + boxH + 10;
        drawRoundRectPath(ctx, boxX, py, boxW, 30, 12);
        ctx.fillStyle = pr.isCorrect ? 'rgba(16, 185, 129, 0.22)' : 'rgba(15, 23, 42, 0.85)';
        ctx.fill();
        ctx.strokeStyle = pr.isCorrect ? 'rgba(52, 211, 153, 0.65)' : 'rgba(255, 255, 255, 0.14)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
        ctx.fillStyle = pr.isCorrect ? '#6EE7B7' : '#CBD5E1';
        ctx.fillText(
          pr.isCorrect
            ? `PRONOSTICO CENTRATO · ${pr.contestant.name.toUpperCase()} 1°!`
            : `PRONOSTICO (${pr.contestant.name}): ${pr.rank}° SU ${pr.total}`,
          stageW / 2,
          py + 15.5
        );
      }
    }
    ctx.restore();
  }

  // 4. Bottom Elimination Ticker
  if (lastElimination) {
    ctx.save();
    const labelName = `${lastElimination.contestant.name} `;
    const labelOut = 'è FUORI!';
    ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
    const wName = ctx.measureText(labelName).width;
    const wOut = ctx.measureText(labelOut).width;
    const pillW = Math.min(stageW - 36, 56 + wName + wOut + 22);
    const pillH = 44;
    const pillX = stageW / 2 - pillW / 2;
    const pillY = stageH - 68;

    drawRoundRectPath(ctx, pillX, pillY, pillW, pillH, 22);
    ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.drawImage(lastElimination.contestant.badgeCanvas, pillX + 8, pillY + 6, 32, 32);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#F1F5F9';
    ctx.fillText(labelName, pillX + 48, pillY + pillH / 2 + 1);
    ctx.fillStyle = '#FB7185';
    ctx.fillText(labelOut, pillX + 48 + wName, pillY + pillH / 2 + 1);
    ctx.restore();
  }
}

/**
 * Generates and downloads a crisp 1080x1920 PNG poster card of the Champion & Top 3 Podium.
 */
export function downloadPodiumPoster(
  winnerInfo: WinnerInfo,
  config: SimulationConfig
): void {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const theme = ARENA_THEMES[config.arenaTheme] ?? ARENA_THEMES.neon;
  // Background gradient
  const bg = ctx.createRadialGradient(W / 2, H * 0.44, 80, W / 2, H * 0.5, H * 0.72);
  bg.addColorStop(0, theme.bgCenter);
  bg.addColorStop(0.55, theme.bgMid);
  bg.addColorStop(1, theme.bgEdge);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle decorative glowing rings
  ctx.save();
  ctx.strokeStyle = `rgba(${theme.ringRgb[0]}, ${theme.ringRgb[1]}, ${theme.ringRgb[2]}, 0.16)`;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(W / 2, 760, 420, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(250, 204, 21, 0.18)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(W / 2, 760, 310, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Header title
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.font = '900 84px "Barlow Condensed", "Plus Jakarta Sans", sans-serif';
  if (config.titlePrefix.trim()) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(config.titlePrefix.trim().toUpperCase(), W / 2, 110);
  }
  if (config.titleHighlight.trim()) {
    ctx.fillStyle = '#FACC15';
    ctx.fillText(config.titleHighlight.trim().toUpperCase(), W / 2, 198);
  }

  // Champion banner
  ctx.font = '800 32px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#FACC15';
  ctx.fillText('CAMPIONE DELL’ARENA', W / 2, 360);

  // Champion emblem
  const badgeR = 190;
  const badgeY = 640;
  const halo = ctx.createRadialGradient(W / 2, badgeY, badgeR * 0.6, W / 2, badgeY, badgeR * 1.7);
  halo.addColorStop(0, 'rgba(250, 204, 21, 0.35)');
  halo.addColorStop(1, 'rgba(250, 204, 21, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(W / 2, badgeY, badgeR * 1.7, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(W / 2, badgeY, badgeR + 10, 0, Math.PI * 2);
  ctx.fillStyle = '#FACC15';
  ctx.fill();

  ctx.drawImage(
    winnerInfo.contestant.badgeCanvas,
    W / 2 - badgeR,
    badgeY - badgeR,
    badgeR * 2,
    badgeR * 2
  );

  // Champion Name & stats
  ctx.font = '900 108px "Barlow Condensed", "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(winnerInfo.contestant.name.toUpperCase(), W / 2, 880);

  ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#94A3B8';
  ctx.fillText(
    `1° POSTO  ·  SUPERATE ${winnerInfo.totalContestants - 1} SQUADRE  ·  ${winnerInfo.durationSeconds}S`,
    W / 2,
    1015
  );

  // Podio Top 3
  if (winnerInfo.podium.length > 0) {
    const cardW = 860;
    const cardX = W / 2 - cardW / 2;
    const cardY = 1130;
    const rowH = 128;
    const cardH = 56 + winnerInfo.podium.length * rowH;

    drawRoundRectPath(ctx, cardX, cardY, cardW, cardH, 36);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 2;
    ctx.stroke();

    winnerInfo.podium.forEach((entry, idx) => {
      const ry = cardY + 28 + idx * rowH;
      drawRoundRectPath(ctx, cardX + 24, ry + 6, cardW - 48, rowH - 12, 24);
      ctx.fillStyle =
        entry.rank === 1 ? 'rgba(250, 204, 21, 0.14)' : 'rgba(255, 255, 255, 0.04)';
      ctx.fill();

      const rankColor =
        entry.rank === 1 ? '#FACC15' : entry.rank === 2 ? '#CBD5E1' : '#B45309';
      ctx.beginPath();
      ctx.arc(cardX + 82, ry + rowH / 2, 28, 0, Math.PI * 2);
      ctx.fillStyle = rankColor;
      ctx.fill();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '900 28px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = entry.rank === 3 ? '#FFFBEB' : '#020617';
      ctx.fillText(`${entry.rank}°`, cardX + 82, ry + rowH / 2 + 2);

      ctx.drawImage(entry.contestant.badgeCanvas, cardX + 136, ry + rowH / 2 - 36, 72, 72);

      ctx.textAlign = 'left';
      ctx.font = '800 36px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(entry.contestant.name, cardX + 234, ry + rowH / 2 + 2);

      ctx.textAlign = 'right';
      ctx.font = '700 30px "JetBrains Mono", monospace';
      ctx.fillStyle = '#94A3B8';
      ctx.fillText(`${entry.timeSec}s`, cardX + cardW - 56, ry + rowH / 2 + 2);
    });
  }
  ctx.restore();

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `podio-${winnerInfo.contestant.shortCode.toLowerCase()}.png`;
  link.click();
}
