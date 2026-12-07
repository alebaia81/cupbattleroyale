import { ContestantDef, RenderedContestant } from '../types/arena';
import { drawAuthenticCrest } from './crestArtwork';

export function generateProceduralBadge(def: ContestantDef, size = 160): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;
  const outerR = size / 2 - 1.5;
  const innerR = outerR - Math.max(3, size * 0.042);

  // Outer white border ring
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();

  // Clip inner circle
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
  ctx.clip();

  const drewAuthentic = drawAuthenticCrest(ctx, def, size);

  if (!drewAuthentic) {
    // Base fill
    ctx.fillStyle = def.primaryColor;
    ctx.fillRect(0, 0, size, size);

    // Geometric emblem pattern
    ctx.fillStyle = def.secondaryColor;
    switch (def.pattern) {
      case 'stripes': {
        const stripeW = size / 5;
        for (let x = -stripeW; x < size + stripeW; x += stripeW * 2) {
          ctx.fillRect(x, 0, stripeW, size);
        }
        break;
      }
      case 'hoops': {
        const hoopH = size / 4.5;
        for (let y = 0; y < size; y += hoopH * 2) {
          ctx.fillRect(0, y, size, hoopH);
        }
        break;
      }
      case 'halves': {
        ctx.fillRect(cx, 0, cx, size);
        break;
      }
      case 'quarters': {
        ctx.fillRect(cx, 0, cx, cy);
        ctx.fillRect(0, cy, cx, cy);
        break;
      }
      case 'sash': {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-Math.PI / 4);
        ctx.fillRect(-size, -size * 0.17, size * 2, size * 0.34);
        ctx.restore();
        break;
      }
      case 'chevron': {
        ctx.beginPath();
        ctx.moveTo(0, cy * 0.65);
        ctx.lineTo(cx, cy * 1.25);
        ctx.lineTo(size, cy * 0.65);
        ctx.lineTo(size, cy * 1.15);
        ctx.lineTo(cx, cy * 1.75);
        ctx.lineTo(0, cy * 1.15);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'cross': {
        const arm = size * 0.22;
        ctx.fillRect(cx - arm / 2, 0, arm, size);
        ctx.fillRect(0, cy - arm / 2, size, arm);
        break;
      }
      case 'centerRing': {
        ctx.beginPath();
        ctx.arc(cx, cy, innerR * 0.72, 0, Math.PI * 2);
        ctx.lineWidth = size * 0.1;
        ctx.strokeStyle = def.secondaryColor;
        ctx.stroke();
        break;
      }
    }

    // Center crest shield behind short code
    const badgeR = innerR * 0.56;
    ctx.beginPath();
    ctx.arc(cx, cy, badgeR, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(7, 11, 25, 0.78)';
    ctx.fill();
    ctx.lineWidth = Math.max(2, size * 0.032);
    ctx.strokeStyle = def.accentColor;
    ctx.stroke();

    const code = def.shortCode.slice(0, 4).toUpperCase();
    const fontSize = code.length >= 4 ? size * 0.21 : code.length === 3 ? size * 0.25 : size * 0.29;
    ctx.font = `900 ${Math.round(fontSize)}px "Barlow Condensed", "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(code, cx, cy + size * 0.02);
  }

  // Subtle top glossy highlight for spherical depth
  const grad = ctx.createRadialGradient(cx, cy * 0.45, size * 0.04, cx, cy, innerR);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.18)');
  grad.addColorStop(0.55, 'rgba(255, 255, 255, 0)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0.22)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  ctx.restore();
  return canvas;
}

export function generateImageBadge(img: HTMLImageElement, size = 160): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const cx = size / 2;
  const cy = size / 2;
  const outerR = size / 2 - 1.5;
  const innerR = outerR - Math.max(3, size * 0.042);

  ctx.save();
  // Crisp white ring border
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();

  // Clip inner circle
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
  ctx.clip();

  // Pure white backing so dark/light official club badges pop cleanly
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, size, size);

  // Draw official crest centered & maximized without clipping shield edges
  const iw = img.naturalWidth || img.width || size;
  const ih = img.naturalHeight || img.height || size;
  const pad = innerR * 0.09;
  const avail = (innerR - pad) * 2;
  const scale = Math.min(avail / iw, avail / ih);
  const dw = iw * scale;
  const dh = ih * scale;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh);

  // Subtle spherical shading
  const grad = ctx.createRadialGradient(cx, cy * 0.45, size * 0.08, cx, cy, innerR);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.06)');
  grad.addColorStop(0.72, 'rgba(0, 0, 0, 0)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0.16)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  ctx.restore();
  return canvas;
}

export function parseFileLabel(filename: string): string {
  const noExt = filename.replace(/\.[^/.]+$/, '');
  const cleaned = noExt.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cleaned) return 'Logo';
  return cleaned
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

const officialBadgeCache = new Map<
  string,
  { badgeCanvas: HTMLCanvasElement; badgeDataUrl: string }
>();

export function renderContestantBadges(defs: ContestantDef[]): RenderedContestant[] {
  return defs.map((def) => {
    if (def.imageUrl) {
      const cached = officialBadgeCache.get(def.imageUrl);
      if (cached) {
        return {
          ...def,
          badgeCanvas: cached.badgeCanvas,
          badgeDataUrl: cached.badgeDataUrl,
        };
      }
    }
    const badgeCanvas = generateProceduralBadge(def, 160);
    return {
      ...def,
      badgeCanvas,
      badgeDataUrl: badgeCanvas.toDataURL('image/png'),
    };
  });
}

function loadCachedOfficialBadge(
  url: string
): Promise<{ badgeCanvas: HTMLCanvasElement; badgeDataUrl: string } | null> {
  const cached = officialBadgeCache.get(url);
  if (cached) return Promise.resolve(cached);

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const badgeCanvas = generateImageBadge(img, 160);
      const entry = {
        badgeCanvas,
        badgeDataUrl: badgeCanvas.toDataURL('image/png'),
      };
      officialBadgeCache.set(url, entry);
      resolve(entry);
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export async function hydrateOfficialLogos(
  contestants: RenderedContestant[]
): Promise<RenderedContestant[]> {
  const uniqueUrls = Array.from(
    new Set(
      contestants
        .map((c) => c.imageUrl)
        .filter((u): u is string => Boolean(u) && !officialBadgeCache.has(u!))
    )
  );

  if (uniqueUrls.length > 0) {
    await Promise.all(uniqueUrls.map((url) => loadCachedOfficialBadge(url)));
  }

  let changed = false;
  const next = contestants.map((c) => {
    if (!c.imageUrl) return c;
    const cached = officialBadgeCache.get(c.imageUrl);
    if (!cached || c.badgeCanvas === cached.badgeCanvas) return c;
    changed = true;
    return {
      ...c,
      badgeCanvas: cached.badgeCanvas,
      badgeDataUrl: cached.badgeDataUrl,
    };
  });

  return changed ? next : contestants;
}

export async function loadCustomLogoContestants(files: FileList | File[]): Promise<RenderedContestant[]> {
  const palette = [
    '#38BDF8',
    '#FACC15',
    '#34D399',
    '#F472B6',
    '#A78BFA',
    '#FB7185',
    '#FB923C',
  ];

  const fileArray = Array.from(files);
  const loaded = await Promise.all(
    fileArray.map(
      (file, index) =>
        new Promise<RenderedContestant | null>((resolve) => {
          const objectUrl = URL.createObjectURL(file);
          const img = new Image();
          img.onload = () => {
            const name = parseFileLabel(file.name);
            const badgeCanvas = generateImageBadge(img, 128);
            const color = palette[index % palette.length];
            const words = name.split(' ').filter(Boolean);
            const shortCode =
              words.length >= 2
                ? `${words[0][0]}${words[1][0]}`.toUpperCase()
                : name.slice(0, 3).toUpperCase();

            URL.revokeObjectURL(objectUrl);
            resolve({
              id: `custom-${index}-${file.name}`,
              name,
              shortCode,
              primaryColor: color,
              secondaryColor: '#FFFFFF',
              accentColor: '#FACC15',
              pattern: 'centerRing',
              imageUrl: badgeCanvas.toDataURL('image/png'),
              badgeCanvas,
              badgeDataUrl: badgeCanvas.toDataURL('image/png'),
            });
          };
          img.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            resolve(null);
          };
          img.src = objectUrl;
        })
    )
  );

  return loaded.filter((item): item is RenderedContestant => item !== null);
}
