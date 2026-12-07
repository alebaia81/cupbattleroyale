import { ContestantDef } from '../types/arena';

function drawCrown(ctx: CanvasRenderingContext2D, cx: number, y: number, w: number, h: number, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.45, y + h);
  ctx.lineTo(cx - w * 0.52, y + h * 0.28);
  ctx.lineTo(cx - w * 0.22, y + h * 0.56);
  ctx.lineTo(cx, y);
  ctx.lineTo(cx + w * 0.22, y + h * 0.56);
  ctx.lineTo(cx + w * 0.52, y + h * 0.28);
  ctx.lineTo(cx + w * 0.45, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(cx - w * 0.44, y + h * 0.88, w * 0.88, h * 0.18);
  ctx.restore();
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  points: number,
  color: string
) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / points - Math.PI / 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawShieldClip(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.72, cy - r * 0.72);
  ctx.lineTo(cx + r * 0.72, cy - r * 0.72);
  ctx.lineTo(cx + r * 0.72, cy + r * 0.05);
  ctx.quadraticCurveTo(cx + r * 0.68, cy + r * 0.62, cx, cy + r * 0.88);
  ctx.quadraticCurveTo(cx - r * 0.68, cy + r * 0.62, cx - r * 0.72, cy + r * 0.05);
  ctx.closePath();
}

function drawSoccerBall(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = Math.max(1.2, r * 0.14);
  ctx.strokeStyle = '#0F172A';
  ctx.stroke();

  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
    const px = cx + Math.cos(a) * r * 0.38;
    const py = cy + Math.sin(a) * r * 0.38;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawAuthenticCrest(
  ctx: CanvasRenderingContext2D,
  def: ContestantDef,
  size: number
): boolean {
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.455;
  const code = def.shortCode.toUpperCase();
  const id = def.id;

  // --- FOOTBALL CLUB REALISTIC CRESTS ---
  if (
    def.category === 'club' ||
    id.startsWith('top5-') ||
    id.startsWith('seriea-') ||
    id.startsWith('premier-') ||
    id.startsWith('liga-') ||
    id.startsWith('bundesliga-') ||
    id.startsWith('ligue1-') ||
    id.startsWith('football-')
  ) {
    switch (code) {
      case 'RMA': {
        // Real Madrid: white circle, blue diagonal sash, gold outer ring & top crown, MCF monogram
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, size, size);
        drawCrown(ctx, cx, cy - r * 0.84, r * 0.72, r * 0.34, '#F59E0B');

        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy + r * 0.14, r * 0.68, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = size * 0.06;
        ctx.strokeStyle = '#EAB308';
        ctx.stroke();
        ctx.clip();

        ctx.save();
        ctx.translate(cx, cy + r * 0.1);
        ctx.rotate(-Math.PI / 4);
        ctx.fillStyle = '#1D4ED8';
        ctx.fillRect(-r, -r * 0.2, r * 2, r * 0.4);
        ctx.restore();

        ctx.font = `900 ${Math.round(size * 0.21)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#EAB308';
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = size * 0.025;
        ctx.strokeText('MCF', cx, cy + r * 0.12);
        ctx.fillText('MCF', cx, cy + r * 0.12);
        ctx.restore();
        return true;
      }

      case 'BAR': {
        // Barcelona: shield with St George Cross + Catalan stripes + FCB gold band + Blaugrana stripes + ball
        ctx.fillStyle = '#0B132B';
        ctx.fillRect(0, 0, size, size);
        ctx.save();
        drawShieldClip(ctx, cx, cy, r * 1.02);
        ctx.fillStyle = '#EDBB00';
        ctx.fill();
        ctx.clip();

        // Top-left white with red St George cross
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(cx - r, cy - r, r, r * 0.78);
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(cx - r * 0.46, cy - r, r * 0.18, r * 0.78);
        ctx.fillRect(cx - r, cy - r * 0.48, r, r * 0.18);

        // Top-right Catalan yellow/red stripes
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(cx, cy - r, r, r * 0.78);
        ctx.fillStyle = '#DC2626';
        for (let i = 0; i < 4; i++) {
          ctx.fillRect(cx + i * r * 0.22 + r * 0.06, cy - r, r * 0.1, r * 0.78);
        }

        // Bottom Blaugrana stripes
        const stripeW = (r * 1.6) / 5;
        for (let i = 0; i < 5; i++) {
          ctx.fillStyle = i % 2 === 0 ? '#004D98' : '#A50044';
          ctx.fillRect(cx - r * 0.8 + i * stripeW, cy + r * 0.08, stripeW + 1, r);
        }

        // Gold center FCB band
        ctx.fillStyle = '#EDBB00';
        ctx.fillRect(cx - r, cy - r * 0.16, r * 2, r * 0.28);
        ctx.fillStyle = '#0F172A';
        ctx.font = `900 ${Math.round(size * 0.16)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('FCB', cx, cy - r * 0.01);

        drawSoccerBall(ctx, cx, cy + r * 0.46, r * 0.2);
        ctx.restore();

        drawShieldClip(ctx, cx, cy, r * 1.02);
        ctx.lineWidth = size * 0.035;
        ctx.strokeStyle = '#EDBB00';
        ctx.stroke();
        return true;
      }

      case 'MCI': {
        // Man City: Sky blue ring, white inner shield with ship + 3 blue diagonal stripes + red rose
        ctx.fillStyle = '#6CABDD';
        ctx.fillRect(0, 0, size, size);
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.7, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = size * 0.03;
        ctx.strokeStyle = '#1C2C5B';
        ctx.stroke();

        ctx.save();
        drawShieldClip(ctx, cx, cy + r * 0.04, r * 0.56);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.clip();
        // Top gold ship band
        ctx.fillStyle = '#EAB308';
        ctx.fillRect(cx - r * 0.6, cy - r * 0.45, r * 1.2, r * 0.36);
        // Ship hull
        ctx.fillStyle = '#92400E';
        ctx.beginPath();
        ctx.moveTo(cx - r * 0.25, cy - r * 0.2);
        ctx.lineTo(cx + r * 0.25, cy - r * 0.2);
        ctx.lineTo(cx + r * 0.15, cy - r * 0.1);
        ctx.lineTo(cx - r * 0.15, cy - r * 0.1);
        ctx.closePath();
        ctx.fill();
        // 3 diagonal stripes bottom
        ctx.fillStyle = '#6CABDD';
        for (let i = -1; i <= 1; i++) {
          ctx.fillRect(cx + i * r * 0.22 - r * 0.05, cy - r * 0.04, r * 0.1, r * 0.7);
        }
        // Lancashire Red Rose
        ctx.beginPath();
        ctx.arc(cx, cy + r * 0.12, r * 0.13, 0, Math.PI * 2);
        ctx.fillStyle = '#E11D48';
        ctx.fill();
        ctx.restore();

        drawShieldClip(ctx, cx, cy + r * 0.04, r * 0.56);
        ctx.lineWidth = size * 0.025;
        ctx.strokeStyle = '#1C2C5B';
        ctx.stroke();
        return true;
      }

      case 'ARS': {
        // Arsenal: Crimson shield, navy lower accent, gold cannon facing right
        ctx.fillStyle = '#063672';
        ctx.fillRect(0, 0, size, size);
        ctx.save();
        drawShieldClip(ctx, cx, cy, r * 0.98);
        ctx.fillStyle = '#EF0107';
        ctx.fill();
        ctx.clip();
        ctx.fillStyle = '#B91C1C';
        ctx.fillRect(cx, cy - r, r, r * 2);
        ctx.restore();

        drawShieldClip(ctx, cx, cy, r * 0.98);
        ctx.lineWidth = size * 0.045;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();
        ctx.lineWidth = size * 0.02;
        ctx.strokeStyle = '#FACC15';
        ctx.stroke();

        // Gold cannon
        ctx.save();
        ctx.fillStyle = '#FACC15';
        ctx.translate(cx, cy + r * 0.12);
        ctx.rotate(-0.14);
        ctx.fillRect(-r * 0.42, -r * 0.12, r * 0.84, r * 0.18);
        ctx.beginPath();
        ctx.arc(-r * 0.12, r * 0.14, r * 0.2, 0, Math.PI * 2);
        ctx.fillStyle = '#F59E0B';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(-r * 0.12, r * 0.14, r * 0.08, 0, Math.PI * 2);
        ctx.fillStyle = '#EF0107';
        ctx.fill();
        ctx.restore();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = `900 ${Math.round(size * 0.15)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('ARSENAL', cx, cy - r * 0.34);
        return true;
      }

      case 'FCB': {
        // Bayern Munich: Red outer ring with white text, inner Bavarian blue & white diamond lozenges
        ctx.fillStyle = '#DC052D';
        ctx.fillRect(0, 0, size, size);
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = size * 0.03;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();

        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.65, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, size, size);
        ctx.translate(cx, cy);
        ctx.rotate(Math.PI / 6);
        const step = r * 0.34;
        ctx.fillStyle = '#0066B2';
        for (let gx = -4; gx <= 4; gx++) {
          for (let gy = -4; gy <= 4; gy++) {
            if ((gx + gy) % 2 === 0) {
              ctx.fillRect(gx * step, gy * step, step, step);
            }
          }
        }
        ctx.restore();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = `900 ${Math.round(size * 0.115)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('BAYERN', cx, cy - r * 0.81);
        ctx.fillText('FCB', cx, cy + r * 0.82);
        return true;
      }

      case 'PSG': {
        // PSG: Deep navy circle, red vertical Eiffel Tower silhouette + gold fleur-de-lis below
        ctx.fillStyle = '#004170';
        ctx.fillRect(0, 0, size, size);
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
        ctx.lineWidth = size * 0.03;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();

        // Red Eiffel Tower
        ctx.fillStyle = '#DA291C';
        ctx.beginPath();
        ctx.moveTo(cx, cy - r * 0.56);
        ctx.lineTo(cx + r * 0.1, cy - r * 0.05);
        ctx.lineTo(cx + r * 0.34, cy + r * 0.36);
        ctx.lineTo(cx + r * 0.15, cy + r * 0.36);
        ctx.quadraticCurveTo(cx, cy + r * 0.14, cx - r * 0.15, cy + r * 0.36);
        ctx.lineTo(cx - r * 0.34, cy + r * 0.36);
        ctx.lineTo(cx - r * 0.1, cy - r * 0.05);
        ctx.closePath();
        ctx.fill();

        // Gold fleur-de-lis dot
        drawStar(ctx, cx, cy + r * 0.45, r * 0.14, r * 0.06, 4, '#FACC15');

        ctx.fillStyle = '#FFFFFF';
        ctx.font = `900 ${Math.round(size * 0.125)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('PSG', cx, cy - r * 0.82);
        return true;
      }

      case 'JUV': {
        // Juventus: Bold modern double-J crest on dark obsidian background
        ctx.fillStyle = '#0B0F19';
        ctx.fillRect(0, 0, size, size);
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineCap = 'square';

        // Outer J
        ctx.lineWidth = size * 0.095;
        ctx.beginPath();
        ctx.moveTo(cx - r * 0.22, cy - r * 0.52);
        ctx.lineTo(cx + r * 0.32, cy - r * 0.52);
        ctx.lineTo(cx + r * 0.32, cy + r * 0.12);
        ctx.quadraticCurveTo(cx + r * 0.32, cy + r * 0.56, cx - r * 0.25, cy + r * 0.64);
        ctx.stroke();

        // Inner J
        ctx.lineWidth = size * 0.075;
        ctx.beginPath();
        ctx.moveTo(cx + r * 0.05, cy - r * 0.24);
        ctx.lineTo(cx + r * 0.05, cy + r * 0.08);
        ctx.quadraticCurveTo(cx + r * 0.05, cy + r * 0.32, cx - r * 0.26, cy + r * 0.38);
        ctx.stroke();
        return true;
      }

      case 'INT': {
        // Inter Milan: Blue circle, black inner ring, gold I M interlocking monogram
        ctx.fillStyle = '#010E80';
        ctx.fillRect(0, 0, size, size);
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.85, 0, Math.PI * 2);
        ctx.lineWidth = size * 0.065;
        ctx.strokeStyle = '#D4AF37';
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.68, 0, Math.PI * 2);
        ctx.fillStyle = '#090D16';
        ctx.fill();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = `900 ${Math.round(size * 0.36)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('IM', cx, cy + size * 0.02);
        return true;
      }

      case 'ACM': {
        // AC Milan: Black/red oval shield, left red/black stripes, right white with red St George Cross
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(0, 0, size, size);
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, cy, r * 0.68, r * 0.92, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.clip();

        // Left half stripes
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = i % 2 === 0 ? '#FB090B' : '#111827';
          ctx.fillRect(cx - r * 0.72 + i * r * 0.18, cy - r, r * 0.18 + 1, r * 2);
        }
        // Right half St George Cross
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(cx + r * 0.24, cy - r, r * 0.16, r * 2);
        ctx.fillRect(cx, cy - r * 0.08, r, r * 0.16);

        // Top & bottom black bands
        ctx.fillStyle = '#111827';
        ctx.fillRect(cx - r, cy - r, r * 2, r * 0.35);
        ctx.fillRect(cx - r, cy + r * 0.56, r * 2, r * 0.45);
        ctx.restore();

        ctx.beginPath();
        ctx.ellipse(cx, cy, r * 0.68, r * 0.92, 0, 0, Math.PI * 2);
        ctx.lineWidth = size * 0.035;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = `900 ${Math.round(size * 0.135)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('ACM', cx, cy - r * 0.68);
        return true;
      }

      case 'BVB': {
        // Borussia Dortmund: Iconic yellow circle, thick black inner ring, bold BVB 09
        ctx.fillStyle = '#FDE100';
        ctx.fillRect(0, 0, size, size);
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.84, 0, Math.PI * 2);
        ctx.lineWidth = size * 0.06;
        ctx.strokeStyle = '#111827';
        ctx.stroke();

        ctx.fillStyle = '#111827';
        ctx.font = `900 ${Math.round(size * 0.27)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('BVB', cx, cy - r * 0.14);
        ctx.font = `900 ${Math.round(size * 0.2)}px "Barlow Condensed", sans-serif`;
        ctx.fillText('09', cx, cy + r * 0.32);
        return true;
      }

      case 'LIV': {
        // Liverpool: Crimson shield, gold Liver bird silhouette + twin flame torches
        ctx.fillStyle = '#C8102E';
        ctx.fillRect(0, 0, size, size);
        drawShieldClip(ctx, cx, cy, r * 0.9);
        ctx.fillStyle = '#991B1B';
        ctx.fill();
        ctx.lineWidth = size * 0.035;
        ctx.strokeStyle = '#00B2A9';
        ctx.stroke();

        // Stylized gold wing/bird crest
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.moveTo(cx, cy - r * 0.45);
        ctx.quadraticCurveTo(cx + r * 0.36, cy - r * 0.22, cx + r * 0.18, cy + r * 0.32);
        ctx.lineTo(cx, cy + r * 0.48);
        ctx.lineTo(cx - r * 0.18, cy + r * 0.32);
        ctx.quadraticCurveTo(cx - r * 0.36, cy - r * 0.22, cx, cy - r * 0.45);
        ctx.fill();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = `900 ${Math.round(size * 0.15)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('LFC', cx, cy + r * 0.08);
        return true;
      }

      case 'CHE': {
        // Chelsea: Royal blue outer ring, bold gold lion crest silhouette
        ctx.fillStyle = '#034694';
        ctx.fillRect(0, 0, size, size);
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
        ctx.lineWidth = size * 0.035;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();

        // Gold rampant silhouette
        ctx.fillStyle = '#DBA111';
        ctx.beginPath();
        ctx.arc(cx, cy - r * 0.18, r * 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(cx - r * 0.14, cy - r * 0.05, r * 0.28, r * 0.42);
        ctx.fillRect(cx - r * 0.32, cy - r * 0.14, r * 0.64, r * 0.12);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = `900 ${Math.round(size * 0.125)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('CHELSEA', cx, cy - r * 0.78);
        return true;
      }

      case 'MUN': {
        // Man Utd: Red & yellow shield with ship sails + golden trident emblem
        ctx.fillStyle = '#DA291C';
        ctx.fillRect(0, 0, size, size);
        drawShieldClip(ctx, cx, cy, r * 0.92);
        ctx.fillStyle = '#B91C1C';
        ctx.fill();
        ctx.lineWidth = size * 0.04;
        ctx.strokeStyle = '#FBE122';
        ctx.stroke();

        // Top yellow sail band
        ctx.fillStyle = '#FBE122';
        ctx.fillRect(cx - r * 0.45, cy - r * 0.48, r * 0.9, r * 0.24);
        // Trident pitchfork
        ctx.strokeStyle = '#FBE122';
        ctx.lineWidth = size * 0.045;
        ctx.beginPath();
        ctx.moveTo(cx, cy - r * 0.1);
        ctx.lineTo(cx, cy + r * 0.56);
        ctx.moveTo(cx - r * 0.22, cy - r * 0.04);
        ctx.lineTo(cx - r * 0.22, cy + r * 0.16);
        ctx.lineTo(cx + r * 0.22, cy + r * 0.16);
        ctx.lineTo(cx + r * 0.22, cy - r * 0.04);
        ctx.stroke();
        return true;
      }

      case 'TOT': {
        // Tottenham: Crisp white & navy badge with cockerel silhouette perched on ball
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = '#132257';
        ctx.beginPath();
        ctx.arc(cx, cy + r * 0.42, r * 0.26, 0, Math.PI * 2);
        ctx.fill();

        // Stylized cockerel silhouette
        ctx.beginPath();
        ctx.moveTo(cx - r * 0.14, cy + r * 0.2);
        ctx.quadraticCurveTo(cx - r * 0.22, cy - r * 0.35, cx + r * 0.12, cy - r * 0.55);
        ctx.lineTo(cx + r * 0.25, cy - r * 0.45);
        ctx.lineTo(cx + r * 0.08, cy - r * 0.22);
        ctx.quadraticCurveTo(cx + r * 0.28, cy - r * 0.05, cx + r * 0.08, cy + r * 0.2);
        ctx.closePath();
        ctx.fill();
        return true;
      }

      case 'ATM': {
        // Atletico Madrid: Shield with navy top-left triangle + 7 stars, red/white stripes bottom
        ctx.fillStyle = '#272E61';
        ctx.fillRect(0, 0, size, size);
        ctx.save();
        drawShieldClip(ctx, cx, cy, r * 0.96);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.clip();

        for (let i = 0; i < 7; i++) {
          if (i % 2 === 0) {
            ctx.fillStyle = '#CB3524';
            ctx.fillRect(cx - r + i * r * 0.28, cy - r, r * 0.28, r * 2);
          }
        }
        // Navy corner
        ctx.fillStyle = '#272E61';
        ctx.beginPath();
        ctx.moveTo(cx - r, cy - r);
        ctx.lineTo(cx + r * 0.55, cy - r);
        ctx.lineTo(cx - r, cy + r * 0.38);
        ctx.closePath();
        ctx.fill();

        drawStar(ctx, cx - r * 0.34, cy - r * 0.34, r * 0.12, r * 0.05, 5, '#FFFFFF');
        drawStar(ctx, cx - r * 0.06, cy - r * 0.5, r * 0.1, r * 0.04, 5, '#FFFFFF');
        ctx.restore();
        drawShieldClip(ctx, cx, cy, r * 0.96);
        ctx.lineWidth = size * 0.035;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();
        return true;
      }

      case 'NAP': {
        // Napoli: Iconic sky blue concentric circle + bold white N
        ctx.fillStyle = '#003C82';
        ctx.fillRect(0, 0, size, size);
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.85, 0, Math.PI * 2);
        ctx.fillStyle = '#12A0D7';
        ctx.fill();
        ctx.lineWidth = size * 0.04;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        ctx.font = `900 ${Math.round(size * 0.52)}px "Plus Jakarta Sans", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('N', cx, cy + size * 0.02);
        return true;
      }

      case 'AJX': {
        // Ajax: White circle with bold red hero silhouette / crest ring
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, size, size);
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.78, 0, Math.PI * 2);
        ctx.lineWidth = size * 0.05;
        ctx.strokeStyle = '#D2122E';
        ctx.stroke();

        ctx.strokeStyle = '#111827';
        ctx.lineWidth = size * 0.032;
        ctx.beginPath();
        ctx.arc(cx, cy - r * 0.06, r * 0.35, -Math.PI * 0.85, Math.PI * 0.35);
        ctx.stroke();
        ctx.fillStyle = '#D2122E';
        ctx.font = `900 ${Math.round(size * 0.17)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('AJAX', cx, cy + r * 0.54);
        return true;
      }

      case 'SLB': {
        // Benfica: Red/white shield with golden eagle silhouette
        ctx.fillStyle = '#E83030';
        ctx.fillRect(0, 0, size, size);
        drawShieldClip(ctx, cx, cy + r * 0.06, r * 0.76);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = size * 0.035;
        ctx.strokeStyle = '#FACC15';
        ctx.stroke();

        // Gold eagle wings across top
        ctx.fillStyle = '#D97706';
        ctx.beginPath();
        ctx.moveTo(cx - r * 0.78, cy - r * 0.35);
        ctx.quadraticCurveTo(cx, cy - r * 0.75, cx + r * 0.78, cy - r * 0.35);
        ctx.lineTo(cx, cy - r * 0.18);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#E83030';
        ctx.font = `900 ${Math.round(size * 0.2)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('SLB', cx, cy + r * 0.28);
        return true;
      }

      case 'FCP': {
        // Porto: Blue/white striped shield + gold top crown
        ctx.fillStyle = '#00428C';
        ctx.fillRect(0, 0, size, size);
        drawCrown(ctx, cx, cy - r * 0.9, r * 0.75, r * 0.36, '#FACC15');
        ctx.save();
        drawShieldClip(ctx, cx, cy + r * 0.1, r * 0.78);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.clip();
        ctx.fillStyle = '#00428C';
        ctx.fillRect(cx - r * 0.65, cy - r, r * 0.25, r * 2);
        ctx.fillRect(cx - r * 0.12, cy - r, r * 0.24, r * 2);
        ctx.fillRect(cx + r * 0.4, cy - r, r * 0.25, r * 2);
        ctx.restore();
        drawShieldClip(ctx, cx, cy + r * 0.1, r * 0.78);
        ctx.lineWidth = size * 0.03;
        ctx.strokeStyle = '#FACC15';
        ctx.stroke();
        return true;
      }

      case 'CEL': {
        // Celtic: Green & white hoops + four-leaf clover
        ctx.fillStyle = '#018749';
        ctx.fillRect(0, 0, size, size);
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.74, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.fillStyle = '#018749';
        const offsets = [
          [-0.2, -0.2],
          [0.2, -0.2],
          [-0.2, 0.2],
          [0.2, 0.2],
        ];
        offsets.forEach(([ox, oy]) => {
          ctx.beginPath();
          ctx.arc(cx + ox * r, cy + oy * r, r * 0.2, 0, Math.PI * 2);
          ctx.fill();
        });
        return true;
      }

      case 'ROM': {
        // AS Roma: Crimson & gold shield with Capitoline silhouette & ASR monogram
        ctx.fillStyle = '#8E1F2F';
        ctx.fillRect(0, 0, size, size);
        drawShieldClip(ctx, cx, cy, r * 0.94);
        ctx.fillStyle = '#8E1F2F';
        ctx.fill();
        ctx.lineWidth = size * 0.04;
        ctx.strokeStyle = '#F0BC42';
        ctx.stroke();
        ctx.fillStyle = '#F0BC42';
        ctx.fillRect(cx - r * 0.55, cy - r * 0.45, r * 1.1, r * 0.32);
        ctx.fillStyle = '#8E1F2F';
        ctx.font = `900 ${Math.round(size * 0.16)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('ROMA', cx, cy - r * 0.29);
        ctx.fillStyle = '#F0BC42';
        ctx.font = `900 ${Math.round(size * 0.22)}px "Barlow Condensed", sans-serif`;
        ctx.fillText('1927', cx, cy + r * 0.22);
        return true;
      }

      case 'B04': {
        // Bayer Leverkusen: Red/black circle with Bayer cross & twin lions gold accent
        ctx.fillStyle = '#111827';
        ctx.fillRect(0, 0, size, size);
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
        ctx.fillStyle = '#E32221';
        ctx.fill();
        ctx.lineWidth = size * 0.035;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `900 ${Math.round(size * 0.14)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('BAYER', cx, cy - r * 0.16);
        ctx.fillText('04', cx, cy + r * 0.18);
        return true;
      }

      case 'VAL': {
        // Valencia: White/orange/black shield with iconic black bat wings at top
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, size, size);
        drawShieldClip(ctx, cx, cy + r * 0.1, r * 0.82);
        ctx.fillStyle = '#F97316';
        ctx.fill();
        ctx.lineWidth = size * 0.035;
        ctx.strokeStyle = '#111827';
        ctx.stroke();
        // Bat silhouette at top
        ctx.fillStyle = '#111827';
        ctx.beginPath();
        ctx.moveTo(cx, cy - r * 0.45);
        ctx.quadraticCurveTo(cx + r * 0.42, cy - r * 0.82, cx + r * 0.72, cy - r * 0.5);
        ctx.lineTo(cx + r * 0.28, cy - r * 0.34);
        ctx.lineTo(cx, cy - r * 0.22);
        ctx.lineTo(cx - r * 0.28, cy - r * 0.34);
        ctx.lineTo(cx - r * 0.72, cy - r * 0.5);
        ctx.quadraticCurveTo(cx - r * 0.42, cy - r * 0.82, cx, cy - r * 0.45);
        ctx.fill();
        drawSoccerBall(ctx, cx, cy + r * 0.26, r * 0.24);
        return true;
      }

      case 'GAL': {
        // Galatasaray: Crimson & gold halves with interlocking G S monogram
        ctx.fillStyle = '#A90432';
        ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = '#FDB912';
        ctx.fillRect(cx, 0, size, size);
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.65, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(15,23,42,0.75)';
        ctx.fill();
        ctx.lineWidth = size * 0.03;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();
        ctx.fillStyle = '#FDB912';
        ctx.font = `900 ${Math.round(size * 0.32)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('GS', cx, cy + size * 0.02);
        return true;
      }

      case 'WOL': {
        // Wolves: Iconic amber gold hexagon with bold black wolf head silhouette
        ctx.fillStyle = '#FDB913';
        ctx.fillRect(0, 0, size, size);
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          const px = cx + Math.cos(a) * r * 0.82;
          const py = cy + Math.sin(a) * r * 0.82;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.lineWidth = size * 0.055;
        ctx.strokeStyle = '#111827';
        ctx.stroke();

        // Geometric wolf head
        ctx.fillStyle = '#111827';
        ctx.beginPath();
        ctx.moveTo(cx - r * 0.38, cy - r * 0.44);
        ctx.lineTo(cx - r * 0.14, cy - r * 0.18);
        ctx.lineTo(cx + r * 0.14, cy - r * 0.18);
        ctx.lineTo(cx + r * 0.38, cy - r * 0.44);
        ctx.lineTo(cx + r * 0.44, cy + r * 0.08);
        ctx.lineTo(cx, cy + r * 0.52);
        ctx.lineTo(cx - r * 0.44, cy + r * 0.08);
        ctx.closePath();
        ctx.fill();
        // Wolf eyes
        ctx.fillStyle = '#FDB913';
        ctx.fillRect(cx - r * 0.24, cy - r * 0.04, r * 0.13, r * 0.07);
        ctx.fillRect(cx + r * 0.11, cy - r * 0.04, r * 0.13, r * 0.07);
        return true;
      }

      case 'NEW': {
        // Newcastle: Black & white stripes with gold crest crown & castle tower
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, size, size);
        for (let i = -2; i <= 2; i += 2) {
          ctx.fillStyle = '#111827';
          ctx.fillRect(cx + i * r * 0.36, 0, r * 0.36, size);
        }
        drawShieldClip(ctx, cx, cy + r * 0.06, r * 0.72);
        ctx.fillStyle = '#111827';
        ctx.fill();
        ctx.lineWidth = size * 0.035;
        ctx.strokeStyle = '#41B6E6';
        ctx.stroke();
        ctx.fillStyle = '#FACC15';
        ctx.font = `900 ${Math.round(size * 0.2)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('NUFC', cx, cy + r * 0.08);
        return true;
      }

      case 'OM': {
        // Marseille: White circle, sky blue OM interlocking monogram + gold star
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, size, size);
        drawStar(ctx, cx, cy - r * 0.58, r * 0.18, r * 0.07, 5, '#FACC15');
        ctx.fillStyle = '#2FAEE0';
        ctx.font = `900 ${Math.round(size * 0.38)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('OM', cx, cy + r * 0.08);
        return true;
      }

      case 'PSV': {
        // PSV: Red & white vertical stripes + black oval badge
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, size, size);
        for (let i = -2; i <= 2; i += 2) {
          ctx.fillStyle = '#ED1C24';
          ctx.fillRect(cx + i * r * 0.36, 0, r * 0.36, size);
        }
        ctx.beginPath();
        ctx.ellipse(cx, cy, r * 0.72, r * 0.42, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#111827';
        ctx.fill();
        ctx.lineWidth = size * 0.03;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `900 ${Math.round(size * 0.23)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('PSV', cx, cy + size * 0.01);
        return true;
      }

      case 'SCP': {
        // Sporting CP: Green & white hoops shield + golden lion mark
        ctx.fillStyle = '#006B3F';
        ctx.fillRect(0, 0, size, size);
        drawShieldClip(ctx, cx, cy, r * 0.9);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.save();
        ctx.clip();
        ctx.fillStyle = '#006B3F';
        for (let i = -2; i <= 2; i += 2) {
          ctx.fillRect(cx - r, cy + i * r * 0.28, r * 2, r * 0.28);
        }
        ctx.restore();
        drawShieldClip(ctx, cx, cy, r * 0.9);
        ctx.lineWidth = size * 0.035;
        ctx.strokeStyle = '#FACC15';
        ctx.stroke();
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.32, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#006B3F';
        ctx.font = `900 ${Math.round(size * 0.17)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('SCP', cx, cy + size * 0.01);
        return true;
      }

      case 'LAZ': {
        // Lazio: Sky blue & white shield with stylized golden eagle wings
        ctx.fillStyle = '#87D8F7';
        ctx.fillRect(0, 0, size, size);
        drawShieldClip(ctx, cx, cy + r * 0.08, r * 0.86);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = size * 0.035;
        ctx.strokeStyle = '#1E293B';
        ctx.stroke();
        // Gold eagle wings
        ctx.fillStyle = '#D97706';
        ctx.beginPath();
        ctx.moveTo(cx - r * 0.72, cy - r * 0.38);
        ctx.quadraticCurveTo(cx, cy - r * 0.68, cx + r * 0.72, cy - r * 0.38);
        ctx.lineTo(cx, cy - r * 0.16);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#0284C7';
        ctx.font = `900 ${Math.round(size * 0.2)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('LAZIO', cx, cy + r * 0.25);
        return true;
      }

      case 'FIO': {
        // Fiorentina: Iconic purple diamond crest with golden fleur-de-lis & ACF
        ctx.fillStyle = '#5A2D81';
        ctx.fillRect(0, 0, size, size);
        ctx.beginPath();
        ctx.moveTo(cx, cy - r * 0.88);
        ctx.lineTo(cx + r * 0.76, cy);
        ctx.lineTo(cx, cy + r * 0.88);
        ctx.lineTo(cx - r * 0.76, cy);
        ctx.closePath();
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = size * 0.04;
        ctx.strokeStyle = '#FACC15';
        ctx.stroke();
        drawStar(ctx, cx, cy - r * 0.14, r * 0.28, r * 0.1, 4, '#DC2626');
        ctx.fillStyle = '#5A2D81';
        ctx.font = `900 ${Math.round(size * 0.17)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('ACF', cx, cy + r * 0.36);
        return true;
      }

      case 'ATA': {
        // Atalanta: Blue & black oval crest with white silhouette band
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(0, 0, size, size);
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, cy, r * 0.68, r * 0.9, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#1E71B8';
        ctx.fill();
        ctx.clip();
        ctx.fillStyle = '#111827';
        ctx.fillRect(cx, cy - r, r, r * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(cx - r, cy - r, r * 2, r * 0.42);
        ctx.restore();
        ctx.beginPath();
        ctx.ellipse(cx, cy, r * 0.68, r * 0.9, 0, 0, Math.PI * 2);
        ctx.lineWidth = size * 0.04;
        ctx.strokeStyle = '#FACC15';
        ctx.stroke();
        ctx.fillStyle = '#111827';
        ctx.font = `900 ${Math.round(size * 0.16)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('ATA', cx, cy - r * 0.56);
        return true;
      }

      case 'BOL': {
        // Bologna: Red & blue striped oval with BFC 1909
        ctx.fillStyle = '#1A2F5A';
        ctx.fillRect(0, 0, size, size);
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, cy, r * 0.7, r * 0.9, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#9E1B32';
        ctx.fill();
        ctx.clip();
        ctx.fillStyle = '#1A2F5A';
        for (let i = -2; i <= 2; i += 2) {
          ctx.fillRect(cx + i * r * 0.28, cy - r, r * 0.28, r * 2);
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(cx - r, cy - r * 0.2, r * 2, r * 0.4);
        ctx.restore();
        ctx.beginPath();
        ctx.ellipse(cx, cy, r * 0.7, r * 0.9, 0, 0, Math.PI * 2);
        ctx.lineWidth = size * 0.035;
        ctx.strokeStyle = '#FACC15';
        ctx.stroke();
        ctx.fillStyle = '#9E1B32';
        ctx.font = `900 ${Math.round(size * 0.19)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('BFC', cx, cy + size * 0.01);
        return true;
      }

      case 'SEV': {
        // Sevilla: White/red shield with gold trim & SFC monogram
        ctx.fillStyle = '#D41920';
        ctx.fillRect(0, 0, size, size);
        drawShieldClip(ctx, cx, cy, r * 0.9);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = size * 0.04;
        ctx.strokeStyle = '#FACC15';
        ctx.stroke();
        ctx.fillStyle = '#D41920';
        ctx.fillRect(cx - r * 0.5, cy + r * 0.1, r * 1.0, r * 0.36);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `900 ${Math.round(size * 0.18)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('SFC', cx, cy + r * 0.28);
        drawSoccerBall(ctx, cx, cy - r * 0.22, r * 0.22);
        return true;
      }

      case 'FEN': {
        // Fenerbahce: Navy & yellow shield with green oak/laurel leaf center
        ctx.fillStyle = '#002D72';
        ctx.fillRect(0, 0, size, size);
        drawShieldClip(ctx, cx, cy, r * 0.9);
        ctx.fillStyle = '#FFED00';
        ctx.fill();
        ctx.lineWidth = size * 0.04;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();
        ctx.fillStyle = '#16A34A';
        ctx.beginPath();
        ctx.ellipse(cx, cy + r * 0.06, r * 0.2, r * 0.36, 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#002D72';
        ctx.font = `900 ${Math.round(size * 0.18)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('FB', cx, cy + r * 0.06);
        return true;
      }

      case 'BJK': {
        // Besiktas: Black & white striped shield with Turkish star-crescent accent
        ctx.fillStyle = '#111827';
        ctx.fillRect(0, 0, size, size);
        drawShieldClip(ctx, cx, cy, r * 0.9);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.save();
        ctx.clip();
        ctx.fillStyle = '#111827';
        ctx.fillRect(cx - r * 0.6, cy - r, r * 0.32, r * 2);
        ctx.fillRect(cx + r * 0.28, cy - r, r * 0.32, r * 2);
        ctx.fillStyle = '#E11D48';
        ctx.fillRect(cx - r * 0.28, cy - r, r * 0.56, r * 0.58);
        ctx.restore();
        drawShieldClip(ctx, cx, cy, r * 0.9);
        ctx.lineWidth = size * 0.035;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();
        ctx.fillStyle = '#111827';
        ctx.font = `900 ${Math.round(size * 0.2)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('BJK', cx, cy + r * 0.25);
        return true;
      }

      case 'AVL': {
        // Aston Villa: Claret & sky blue shield with golden lion
        ctx.fillStyle = '#670E36';
        ctx.fillRect(0, 0, size, size);
        drawShieldClip(ctx, cx, cy, r * 0.9);
        ctx.fillStyle = '#95BFE5';
        ctx.fill();
        ctx.lineWidth = size * 0.04;
        ctx.strokeStyle = '#FEE505';
        ctx.stroke();
        ctx.fillStyle = '#670E36';
        ctx.fillRect(cx - r * 0.52, cy - r * 0.26, r * 1.04, r * 0.65);
        ctx.fillStyle = '#FEE505';
        ctx.font = `900 ${Math.round(size * 0.22)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('AVFC', cx, cy + r * 0.07);
        return true;
      }

      case 'TOR': {
        // Torino: Granata shield with golden rampart bull silhouette
        ctx.fillStyle = '#8A1E2F';
        ctx.fillRect(0, 0, size, size);
        drawShieldClip(ctx, cx, cy, r * 0.88);
        ctx.fillStyle = '#6D1422';
        ctx.fill();
        ctx.lineWidth = size * 0.04;
        ctx.strokeStyle = '#FACC15';
        ctx.stroke();
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.arc(cx, cy - r * 0.16, r * 0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(cx - r * 0.16, cy - r * 0.02, r * 0.32, r * 0.36);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `900 ${Math.round(size * 0.16)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('TORO', cx, cy + r * 0.5);
        return true;
      }

      case 'PAR': {
        // Parma: White shield with bold black cross + yellow/blue accent border
        ctx.fillStyle = '#FFCD00';
        ctx.fillRect(0, 0, size, size);
        drawShieldClip(ctx, cx, cy, r * 0.9);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.save();
        ctx.clip();
        ctx.fillStyle = '#111827';
        ctx.fillRect(cx - r * 0.16, cy - r, r * 0.32, r * 2);
        ctx.fillRect(cx - r, cy - r * 0.16, r * 2, r * 0.32);
        ctx.restore();
        drawShieldClip(ctx, cx, cy, r * 0.9);
        ctx.lineWidth = size * 0.04;
        ctx.strokeStyle = '#003399';
        ctx.stroke();
        return true;
      }

      case 'ASM': {
        // AS Monaco: Red & white diagonal shield with golden crown
        ctx.fillStyle = '#111827';
        ctx.fillRect(0, 0, size, size);
        drawCrown(ctx, cx, cy - r * 0.84, r * 0.65, r * 0.3, '#D4AF37');
        ctx.save();
        drawShieldClip(ctx, cx, cy + r * 0.12, r * 0.78);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.clip();
        ctx.fillStyle = '#E51A22';
        ctx.beginPath();
        ctx.moveTo(cx - r, cy - r);
        ctx.lineTo(cx + r, cy - r);
        ctx.lineTo(cx - r, cy + r);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        drawShieldClip(ctx, cx, cy + r * 0.12, r * 0.78);
        ctx.lineWidth = size * 0.035;
        ctx.strokeStyle = '#D4AF37';
        ctx.stroke();
        ctx.fillStyle = '#111827';
        ctx.font = `900 ${Math.round(size * 0.16)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('ASM', cx + r * 0.18, cy + r * 0.34);
        return true;
      }

      case 'OL': {
        // Olympique Lyonnais: White/blue/red shield with OL gold monogram
        ctx.fillStyle = '#0047A0';
        ctx.fillRect(0, 0, size, size);
        ctx.save();
        drawShieldClip(ctx, cx, cy, r * 0.9);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.clip();
        ctx.fillStyle = '#0047A0';
        ctx.fillRect(cx - r, cy - r, r * 2, r * 0.56);
        ctx.fillStyle = '#DA291C';
        ctx.fillRect(cx, cy - r * 0.44, r, r * 1.44);
        ctx.restore();
        drawShieldClip(ctx, cx, cy, r * 0.9);
        ctx.lineWidth = size * 0.035;
        ctx.strokeStyle = '#D4AF37';
        ctx.stroke();
        ctx.fillStyle = '#D4AF37';
        ctx.font = `900 ${Math.round(size * 0.34)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = size * 0.03;
        ctx.strokeText('OL', cx, cy + r * 0.14);
        ctx.fillText('OL', cx, cy + r * 0.14);
        return true;
      }

      case 'LOSC': {
        // Lille: Red & navy pentagon crest
        ctx.fillStyle = '#1B2A4A';
        ctx.fillRect(0, 0, size, size);
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
          const px = cx + Math.cos(a) * r * 0.84;
          const py = cy + Math.sin(a) * r * 0.84;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = '#E01E37';
        ctx.fill();
        ctx.lineWidth = size * 0.04;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `900 ${Math.round(size * 0.22)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('LOSC', cx, cy + r * 0.06);
        return true;
      }

      case 'RBL': {
        // RB Leipzig: White crest with twin red bulls & ball
        ctx.fillStyle = '#001F4D';
        ctx.fillRect(0, 0, size, size);
        drawShieldClip(ctx, cx, cy, r * 0.9);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = size * 0.04;
        ctx.strokeStyle = '#DD0741';
        ctx.stroke();
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.arc(cx, cy - r * 0.06, r * 0.26, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#DD0741';
        ctx.fillRect(cx - r * 0.54, cy - r * 0.2, r * 0.42, r * 0.22);
        ctx.fillRect(cx + r * 0.12, cy - r * 0.2, r * 0.42, r * 0.22);
        ctx.fillStyle = '#001F4D';
        ctx.font = `900 ${Math.round(size * 0.19)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('RBL', cx, cy + r * 0.36);
        return true;
      }

      case 'VFB': {
        // Stuttgart: White shield with iconic red chest hoop + VfB
        ctx.fillStyle = '#E32219';
        ctx.fillRect(0, 0, size, size);
        ctx.save();
        drawShieldClip(ctx, cx, cy, r * 0.9);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.clip();
        ctx.fillStyle = '#E32219';
        ctx.fillRect(cx - r, cy - r * 0.2, r * 2, r * 0.42);
        ctx.restore();
        drawShieldClip(ctx, cx, cy, r * 0.9);
        ctx.lineWidth = size * 0.04;
        ctx.strokeStyle = '#111827';
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `900 ${Math.round(size * 0.2)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('VfB', cx, cy + size * 0.01);
        return true;
      }

      case 'SGE': {
        // Eintracht Frankfurt: White & red circle with bold black eagle wings
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, size, size);
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.84, 0, Math.PI * 2);
        ctx.lineWidth = size * 0.06;
        ctx.strokeStyle = '#E1000F';
        ctx.stroke();
        ctx.fillStyle = '#111827';
        ctx.beginPath();
        ctx.moveTo(cx, cy - r * 0.45);
        ctx.lineTo(cx + r * 0.56, cy - r * 0.14);
        ctx.lineTo(cx + r * 0.2, cy + r * 0.42);
        ctx.lineTo(cx, cy + r * 0.2);
        ctx.lineTo(cx - r * 0.2, cy + r * 0.42);
        ctx.lineTo(cx - r * 0.56, cy - r * 0.14);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#E1000F';
        ctx.font = `900 ${Math.round(size * 0.16)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('SGE', cx, cy + r * 0.5);
        return true;
      }

      case 'SVW': {
        // Werder Bremen: Iconic green diamond with bold white W
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, size, size);
        ctx.beginPath();
        ctx.moveTo(cx, cy - r * 0.86);
        ctx.lineTo(cx + r * 0.78, cy);
        ctx.lineTo(cx, cy + r * 0.86);
        ctx.lineTo(cx - r * 0.78, cy);
        ctx.closePath();
        ctx.fillStyle = '#1D9053';
        ctx.fill();
        ctx.lineWidth = size * 0.04;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `900 ${Math.round(size * 0.4)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('W', cx, cy + size * 0.02);
        return true;
      }

      case 'WOB': {
        // Wolfsburg: Bright green circle with white W ring
        ctx.fillStyle = '#65B32E';
        ctx.fillRect(0, 0, size, size);
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.78, 0, Math.PI * 2);
        ctx.lineWidth = size * 0.055;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `900 ${Math.round(size * 0.46)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('W', cx, cy + size * 0.02);
        return true;
      }

      case 'WHU': {
        // West Ham: Claret shield with sky blue crossed hammers motif
        ctx.fillStyle = '#7A263A';
        ctx.fillRect(0, 0, size, size);
        drawShieldClip(ctx, cx, cy, r * 0.9);
        ctx.fillStyle = '#7A263A';
        ctx.fill();
        ctx.lineWidth = size * 0.045;
        ctx.strokeStyle = '#1BB1E7';
        ctx.stroke();
        // Crossed hammers
        ctx.strokeStyle = '#FACC15';
        ctx.lineWidth = size * 0.06;
        ctx.beginPath();
        ctx.moveTo(cx - r * 0.42, cy + r * 0.34);
        ctx.lineTo(cx + r * 0.42, cy - r * 0.34);
        ctx.moveTo(cx + r * 0.42, cy + r * 0.34);
        ctx.lineTo(cx - r * 0.42, cy - r * 0.34);
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `900 ${Math.round(size * 0.18)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('WHU', cx, cy + r * 0.48);
        return true;
      }

      case 'EVE': {
        // Everton: Royal blue shield with white Prince Rupert's Tower
        ctx.fillStyle = '#003399';
        ctx.fillRect(0, 0, size, size);
        drawShieldClip(ctx, cx, cy, r * 0.9);
        ctx.fillStyle = '#003399';
        ctx.fill();
        ctx.lineWidth = size * 0.04;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(cx - r * 0.24, cy - r * 0.24, r * 0.48, r * 0.56);
        ctx.beginPath();
        ctx.moveTo(cx - r * 0.3, cy - r * 0.24);
        ctx.lineTo(cx, cy - r * 0.56);
        ctx.lineTo(cx + r * 0.3, cy - r * 0.24);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#FACC15';
        ctx.font = `900 ${Math.round(size * 0.16)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('EFC', cx, cy + r * 0.5);
        return true;
      }

      case 'NFO': {
        // Nottingham Forest: Crimson circle with iconic white stylized tree
        ctx.fillStyle = '#DD0000';
        ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(cx, cy - r * 0.18, r * 0.38, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(cx - r * 0.09, cy + r * 0.1, r * 0.18, r * 0.44);
        ctx.fillStyle = '#DD0000';
        ctx.font = `900 ${Math.round(size * 0.16)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('NFFC', cx, cy - r * 0.16);
        return true;
      }

      case 'LEI': {
        // Leicester City: Royal blue circle with golden fox silhouette
        ctx.fillStyle = '#003090';
        ctx.fillRect(0, 0, size, size);
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.78, 0, Math.PI * 2);
        ctx.lineWidth = size * 0.045;
        ctx.strokeStyle = '#FDBE11';
        ctx.stroke();
        ctx.fillStyle = '#FDBE11';
        ctx.beginPath();
        ctx.moveTo(cx - r * 0.32, cy - r * 0.34);
        ctx.lineTo(cx - r * 0.1, cy - r * 0.12);
        ctx.lineTo(cx + r * 0.1, cy - r * 0.12);
        ctx.lineTo(cx + r * 0.32, cy - r * 0.34);
        ctx.lineTo(cx + r * 0.36, cy + r * 0.08);
        ctx.lineTo(cx, cy + r * 0.42);
        ctx.lineTo(cx - r * 0.36, cy + r * 0.08);
        ctx.closePath();
        ctx.fill();
        return true;
      }

      case 'ATH': {
        // Athletic Bilbao: Red & white striped shield with black top corner
        ctx.fillStyle = '#111827';
        ctx.fillRect(0, 0, size, size);
        ctx.save();
        drawShieldClip(ctx, cx, cy, r * 0.9);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.clip();
        for (let i = -2; i <= 2; i += 2) {
          ctx.fillStyle = '#EE2523';
          ctx.fillRect(cx + i * r * 0.32, cy - r, r * 0.32, r * 2);
        }
        ctx.fillStyle = '#111827';
        ctx.fillRect(cx - r, cy - r, r * 0.85, r * 0.7);
        ctx.restore();
        drawShieldClip(ctx, cx, cy, r * 0.9);
        ctx.lineWidth = size * 0.04;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `900 ${Math.round(size * 0.2)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.strokeStyle = '#111827';
        ctx.lineWidth = size * 0.04;
        ctx.strokeText('ATH', cx, cy + r * 0.2);
        ctx.fillText('ATH', cx, cy + r * 0.2);
        return true;
      }

      case 'RSO': {
        // Real Sociedad: Blue & white striped shield with golden crown & ball
        ctx.fillStyle = '#0067B1';
        ctx.fillRect(0, 0, size, size);
        drawCrown(ctx, cx, cy - r * 0.84, r * 0.65, r * 0.3, '#FACC15');
        ctx.save();
        drawShieldClip(ctx, cx, cy + r * 0.12, r * 0.78);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.clip();
        for (let i = -2; i <= 2; i += 2) {
          ctx.fillStyle = '#0067B1';
          ctx.fillRect(cx + i * r * 0.3, cy - r, r * 0.3, r * 2);
        }
        ctx.restore();
        drawShieldClip(ctx, cx, cy + r * 0.12, r * 0.78);
        ctx.lineWidth = size * 0.035;
        ctx.strokeStyle = '#FACC15';
        ctx.stroke();
        drawSoccerBall(ctx, cx, cy + r * 0.16, r * 0.26);
        return true;
      }

      case 'BET': {
        // Real Betis: Green & white striped triangle crest with gold crown
        ctx.fillStyle = '#0BB363';
        ctx.fillRect(0, 0, size, size);
        drawCrown(ctx, cx, cy - r * 0.84, r * 0.68, r * 0.32, '#FACC15');
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cx - r * 0.82, cy - r * 0.36);
        ctx.lineTo(cx + r * 0.82, cy - r * 0.36);
        ctx.lineTo(cx, cy + r * 0.84);
        ctx.closePath();
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.clip();
        for (let i = -2; i <= 2; i += 2) {
          ctx.fillStyle = '#0BB363';
          ctx.fillRect(cx + i * r * 0.28, cy - r, r * 0.28, r * 2);
        }
        ctx.restore();
        ctx.beginPath();
        ctx.moveTo(cx - r * 0.82, cy - r * 0.36);
        ctx.lineTo(cx + r * 0.82, cy - r * 0.36);
        ctx.lineTo(cx, cy + r * 0.84);
        ctx.closePath();
        ctx.lineWidth = size * 0.035;
        ctx.strokeStyle = '#FACC15';
        ctx.stroke();
        return true;
      }

      case 'VIL': {
        // Villarreal: Bright yellow shield with blue V monogram & gold crown
        ctx.fillStyle = '#005187';
        ctx.fillRect(0, 0, size, size);
        drawCrown(ctx, cx, cy - r * 0.84, r * 0.64, r * 0.3, '#FACC15');
        drawShieldClip(ctx, cx, cy + r * 0.12, r * 0.78);
        ctx.fillStyle = '#FFE667';
        ctx.fill();
        ctx.lineWidth = size * 0.04;
        ctx.strokeStyle = '#005187';
        ctx.stroke();
        ctx.fillStyle = '#005187';
        ctx.font = `900 ${Math.round(size * 0.3)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('VCF', cx, cy + r * 0.16);
        return true;
      }

      default: {
        // High-craft stylized club shield fallback supporting all 8 EmblemPattern variants
        ctx.fillStyle = def.primaryColor;
        ctx.fillRect(0, 0, size, size);
        ctx.save();
        drawShieldClip(ctx, cx, cy, r * 0.88);
        ctx.fillStyle = def.secondaryColor;
        ctx.fill();
        ctx.clip();

        ctx.fillStyle = def.primaryColor;
        switch (def.pattern) {
          case 'stripes': {
            for (let i = -2; i <= 2; i += 2) {
              ctx.fillRect(cx + i * r * 0.28, cy - r, r * 0.28, r * 2);
            }
            break;
          }
          case 'hoops': {
            for (let i = -2; i <= 2; i += 2) {
              ctx.fillRect(cx - r, cy + i * r * 0.28, r * 2, r * 0.28);
            }
            break;
          }
          case 'halves': {
            ctx.fillRect(cx - r, cy - r, r, r * 2);
            break;
          }
          case 'quarters': {
            ctx.fillRect(cx - r, cy - r, r, r);
            ctx.fillRect(cx, cy, r, r);
            break;
          }
          case 'sash': {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(-Math.PI / 4);
            ctx.fillRect(-r * 1.4, -r * 0.26, r * 2.8, r * 0.52);
            ctx.restore();
            break;
          }
          case 'chevron': {
            ctx.beginPath();
            ctx.moveTo(cx - r, cy - r * 0.3);
            ctx.lineTo(cx, cy + r * 0.36);
            ctx.lineTo(cx + r, cy - r * 0.3);
            ctx.lineTo(cx + r, cy + r * 0.22);
            ctx.lineTo(cx, cy + r * 0.88);
            ctx.lineTo(cx - r, cy + r * 0.22);
            ctx.closePath();
            ctx.fill();
            break;
          }
          case 'cross': {
            ctx.fillRect(cx - r * 0.2, cy - r, r * 0.4, r * 2);
            ctx.fillRect(cx - r, cy - r * 0.2, r * 2, r * 0.4);
            break;
          }
          case 'centerRing':
          default: {
            ctx.beginPath();
            ctx.arc(cx, cy, r * 0.52, 0, Math.PI * 2);
            ctx.fill();
            break;
          }
        }
        ctx.restore();

        drawShieldClip(ctx, cx, cy, r * 0.88);
        ctx.lineWidth = size * 0.036;
        ctx.strokeStyle = def.accentColor;
        ctx.stroke();

        // Center crest banner for legible club code
        ctx.fillStyle = 'rgba(7, 11, 25, 0.84)';
        ctx.fillRect(cx - r * 0.68, cy - r * 0.24, r * 1.36, r * 0.48);
        ctx.strokeStyle = def.accentColor;
        ctx.lineWidth = size * 0.018;
        ctx.strokeRect(cx - r * 0.68, cy - r * 0.24, r * 1.36, r * 0.48);

        ctx.fillStyle = '#FFFFFF';
        const fontSize = code.length >= 4 ? size * 0.18 : size * 0.22;
        ctx.font = `900 ${Math.round(fontSize)}px "Barlow Condensed", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(code, cx, cy + size * 0.01);
        return true;
      }
    }
  }

  // --- REAL COUNTRY FLAGS ---
  if (def.category === 'country' || id.startsWith('countries-')) {
    switch (code) {
      case 'BRA': {
        ctx.fillStyle = '#009C3B';
        ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = '#FFDF00';
        ctx.beginPath();
        ctx.moveTo(cx, cy - r * 0.72);
        ctx.lineTo(cx + r * 0.9, cy);
        ctx.lineTo(cx, cy + r * 0.72);
        ctx.lineTo(cx - r * 0.9, cy);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.42, 0, Math.PI * 2);
        ctx.fillStyle = '#002776';
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = size * 0.04;
        ctx.beginPath();
        ctx.arc(cx, cy + r * 0.5, r * 0.65, -Math.PI * 0.72, -Math.PI * 0.28);
        ctx.stroke();
        return true;
      }
      case 'ARG': {
        ctx.fillStyle = '#75AADB';
        ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, size * 0.34, size, size * 0.32);
        drawStar(ctx, cx, cy, r * 0.26, r * 0.13, 12, '#F6B40E');
        return true;
      }
      case 'ENG': {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = '#CE1124';
        ctx.fillRect(cx - size * 0.11, 0, size * 0.22, size);
        ctx.fillRect(0, cy - size * 0.11, size, size * 0.22);
        return true;
      }
      case 'JPN': {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, size, size);
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.56, 0, Math.PI * 2);
        ctx.fillStyle = '#BC002D';
        ctx.fill();
        return true;
      }
      case 'USA': {
        for (let i = 0; i < 9; i++) {
          ctx.fillStyle = i % 2 === 0 ? '#B31942' : '#FFFFFF';
          ctx.fillRect(0, (i * size) / 9, size, size / 9 + 1);
        }
        ctx.fillStyle = '#0A3161';
        ctx.fillRect(0, 0, size * 0.52, size * 0.54);
        drawStar(ctx, size * 0.28, size * 0.28, r * 0.18, r * 0.08, 5, '#FFFFFF');
        return true;
      }
      case 'CAN': {
        ctx.fillStyle = '#FF0000';
        ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(size * 0.24, 0, size * 0.52, size);
        drawStar(ctx, cx, cy, r * 0.36, r * 0.16, 7, '#FF0000');
        return true;
      }
      case 'CRO': {
        for (let gx = 0; gx < 5; gx++) {
          for (let gy = 0; gy < 5; gy++) {
            ctx.fillStyle = (gx + gy) % 2 === 0 ? '#FF0000' : '#FFFFFF';
            ctx.fillRect((gx * size) / 5, (gy * size) / 5, size / 5 + 1, size / 5 + 1);
          }
        }
        return true;
      }
      case 'KOR': {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, size, size);
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.48, Math.PI, Math.PI * 2);
        ctx.fillStyle = '#CD2E3A';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.48, 0, Math.PI);
        ctx.fillStyle = '#0047A0';
        ctx.fill();
        return true;
      }
      case 'TUR':
      case 'TUN': {
        ctx.fillStyle = '#E30A17';
        ctx.fillRect(0, 0, size, size);
        ctx.beginPath();
        ctx.arc(cx - r * 0.1, cy, r * 0.42, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cx + r * 0.02, cy, r * 0.34, 0, Math.PI * 2);
        ctx.fillStyle = '#E30A17';
        ctx.fill();
        drawStar(ctx, cx + r * 0.35, cy, r * 0.16, r * 0.07, 5, '#FFFFFF');
        return true;
      }
      case 'MAR': {
        ctx.fillStyle = '#C1272D';
        ctx.fillRect(0, 0, size, size);
        drawStar(ctx, cx, cy, r * 0.48, r * 0.2, 5, '#006233');
        return true;
      }
      case 'SUI': {
        ctx.fillStyle = '#D52B1E';
        ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(cx - r * 0.18, cy - r * 0.56, r * 0.36, r * 1.12);
        ctx.fillRect(cx - r * 0.56, cy - r * 0.18, r * 1.12, r * 0.36);
        return true;
      }
      case 'FRA':
      case 'ITA':
      case 'BEL':
      case 'IRL':
      case 'MEX':
      case 'PER':
      case 'NGA':
      case 'CIV':
      case 'CMR':
      case 'SEN': {
        const w3 = size / 3;
        ctx.fillStyle = def.primaryColor;
        ctx.fillRect(0, 0, w3 + 1, size);
        ctx.fillStyle = def.secondaryColor;
        ctx.fillRect(w3, 0, w3 + 1, size);
        ctx.fillStyle = def.accentColor;
        ctx.fillRect(w3 * 2, 0, w3 + 1, size);
        return true;
      }
      case 'GER':
      case 'ESP':
      case 'NED':
      case 'UKR':
      case 'POL':
      case 'COL':
      case 'EGY':
      case 'IND':
      case 'HUN':
      case 'AUT':
      case 'IDN': {
        const h3 = size / 3;
        ctx.fillStyle = def.primaryColor;
        ctx.fillRect(0, 0, size, h3 + 1);
        ctx.fillStyle = def.secondaryColor;
        ctx.fillRect(0, h3, size, h3 + 1);
        ctx.fillStyle = def.accentColor;
        ctx.fillRect(0, h3 * 2, size, h3 + 1);
        return true;
      }
      default:
        return false;
    }
  }

  // --- REAL TECH & BRAND VECTOR LOGOS ---
  if (def.category === 'brand' || id.startsWith('tech-')) {
    switch (code) {
      case 'GOOG': {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, size, size);
        const lw = size * 0.15;
        ctx.lineWidth = lw;
        const arcs: Array<[number, number, string]> = [
          [-0.4, 0.85, '#4285F4'],
          [0.85, 2.35, '#34A853'],
          [2.35, 3.65, '#FBBC05'],
          [3.65, 5.55, '#EA4335'],
        ];
        arcs.forEach(([s, e, color]) => {
          ctx.beginPath();
          ctx.arc(cx, cy, r * 0.62, s, e);
          ctx.strokeStyle = color;
          ctx.stroke();
        });
        ctx.fillStyle = '#4285F4';
        ctx.fillRect(cx, cy - lw / 2, r * 0.72, lw);
        return true;
      }
      case 'MSFT': {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, size, size);
        const sq = r * 0.56;
        const gap = r * 0.08;
        ctx.fillStyle = '#F25022';
        ctx.fillRect(cx - sq - gap / 2, cy - sq - gap / 2, sq, sq);
        ctx.fillStyle = '#7FBA00';
        ctx.fillRect(cx + gap / 2, cy - sq - gap / 2, sq, sq);
        ctx.fillStyle = '#00A4EF';
        ctx.fillRect(cx - sq - gap / 2, cy + gap / 2, sq, sq);
        ctx.fillStyle = '#FFB900';
        ctx.fillRect(cx + gap / 2, cy + gap / 2, sq, sq);
        return true;
      }
      case 'AAPL': {
        ctx.fillStyle = '#111827';
        ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(cx, cy + r * 0.12, r * 0.52, 0, Math.PI * 2);
        ctx.fill();
        // Bite cutout
        ctx.beginPath();
        ctx.arc(cx + r * 0.48, cy + r * 0.04, r * 0.24, 0, Math.PI * 2);
        ctx.fillStyle = '#111827';
        ctx.fill();
        // Leaf
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.ellipse(cx + r * 0.08, cy - r * 0.52, r * 0.18, r * 0.09, -Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
        return true;
      }
      case 'NFLX': {
        ctx.fillStyle = '#141414';
        ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = '#B91C1C';
        ctx.fillRect(cx - r * 0.45, cy - r * 0.56, r * 0.24, r * 1.12);
        ctx.fillRect(cx + r * 0.21, cy - r * 0.56, r * 0.24, r * 1.12);
        ctx.fillStyle = '#E50914';
        ctx.beginPath();
        ctx.moveTo(cx - r * 0.45, cy - r * 0.56);
        ctx.lineTo(cx - r * 0.21, cy - r * 0.56);
        ctx.lineTo(cx + r * 0.45, cy + r * 0.56);
        ctx.lineTo(cx + r * 0.21, cy + r * 0.56);
        ctx.closePath();
        ctx.fill();
        return true;
      }
      case 'SPOT': {
        ctx.fillStyle = '#1DB954';
        ctx.fillRect(0, 0, size, size);
        ctx.strokeStyle = '#111827';
        ctx.lineCap = 'round';
        [0, 1, 2].forEach((i) => {
          ctx.lineWidth = size * (0.085 - i * 0.012);
          ctx.beginPath();
          ctx.arc(cx - r * 0.05, cy + r * 0.65, r * (0.98 - i * 0.26), -Math.PI * 0.72, -Math.PI * 0.26);
          ctx.stroke();
        });
        return true;
      }
      case 'NKE': {
        ctx.fillStyle = '#111827';
        ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(cx - r * 0.62, cy - r * 0.16);
        ctx.quadraticCurveTo(cx - r * 0.3, cy + r * 0.32, cx + r * 0.68, cy - r * 0.26);
        ctx.quadraticCurveTo(cx - r * 0.22, cy + r * 0.05, cx - r * 0.42, cy - r * 0.28);
        ctx.closePath();
        ctx.fill();
        return true;
      }
      case 'YT': {
        ctx.fillStyle = '#FF0000';
        ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(cx - r * 0.26, cy - r * 0.34);
        ctx.lineTo(cx + r * 0.42, cy);
        ctx.lineTo(cx - r * 0.26, cy + r * 0.34);
        ctx.closePath();
        ctx.fill();
        return true;
      }
      case 'BMW': {
        ctx.fillStyle = '#111827';
        ctx.fillRect(0, 0, size, size);
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.64, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, r * 0.62, Math.PI, Math.PI * 1.5);
        ctx.closePath();
        ctx.fillStyle = '#0066B1';
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, r * 0.62, 0, Math.PI * 0.5);
        ctx.closePath();
        ctx.fill();
        return true;
      }
      case 'TSLA': {
        ctx.fillStyle = '#CC0000';
        ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(cx - r * 0.58, cy - r * 0.34);
        ctx.quadraticCurveTo(cx, cy - r * 0.54, cx + r * 0.58, cy - r * 0.34);
        ctx.lineTo(cx + r * 0.48, cy - r * 0.2);
        ctx.quadraticCurveTo(cx, cy - r * 0.35, cx - r * 0.48, cy - r * 0.2);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(cx - r * 0.14, cy - r * 0.26);
        ctx.lineTo(cx + r * 0.14, cy - r * 0.26);
        ctx.lineTo(cx, cy + r * 0.62);
        ctx.closePath();
        ctx.fill();
        return true;
      }
      default:
        return false;
    }
  }

  return false;
}
