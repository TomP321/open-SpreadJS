import { asRecord } from '../../object-access.ts';
import type { JsonRecord } from '../../serialization.ts';
import { SlicerStyle, resolveSlicerColor } from './styles.ts';
import type { ItemRect } from './slicer-grid-layout.ts';

interface ResolvedParts {
  back: unknown;
  fore: string;
  font: string;
  border: string;
}

/** Convert a style font (pt) into a canvas font string scaled by zoom. */
export function canvasFont(
  styleInfo: JsonRecord | undefined,
  zoom: number,
  fallback = '11pt Calibri',
): string {
  const raw = String(styleInfo?.font ?? fallback);
  const scaled = raw.replace(
    /(\d+(?:\.\d+)?)pt/g,
    (_m, size: string) => `${(((Number(size) * 96) / 72) * zoom).toFixed(2)}px`,
  );
  return /[a-z]$/i.test(scaled) ? scaled : `${scaled}px Calibri, sans-serif`;
}

export function resolveParts(style: SlicerStyle, key: string): ResolvedParts {
  const json = style.info(key)?.toJSON() ?? {};
  const borderRecord = asRecord(json.borderLeft ?? {});
  return {
    back: json.backColor,
    fore: resolveSlicerColor(json.foreColor ?? 'black'),
    font: String(json.font ?? 'normal normal 11pt calibri'),
    border: resolveSlicerColor(borderRecord.borderColor ?? 'transparent'),
  };
}

export function fillStyle(
  ctx: CanvasRenderingContext2D,
  value: unknown,
  rect: ItemRect,
): string | CanvasGradient {
  if (value && typeof value === 'object') {
    // Raw gradient JSON is intentionally not normalized before painting.
    const grad = value as {
      degree?: number;
      stops?: { position: number; color: string }[];
    };
    const stops = grad.stops ?? [];
    const vertical = Number(grad.degree ?? 0) % 180 === 90;
    const gradient = vertical
      ? ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.height)
      : ctx.createLinearGradient(rect.x, rect.y, rect.x + rect.width, rect.y);
    for (const stop of stops) gradient.addColorStop(stop.position, stop.color);
    return gradient;
  }
  return resolveSlicerColor(value ?? 'transparent');
}

/** Linear blend of two #rrggbb colours (t = 0 → a, 1 → b). */
export function mixHex(a: string, b: string, t: number): string {
  const parse = (h: string): number[] =>
    [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const ca = parse(a.startsWith('#') ? a : '#000000');
  const cb = parse(b.startsWith('#') ? b : '#000000');
  return (
    '#' +
    ca
      .map((v, i) =>
        Math.round(v + (cb[i] - v) * t)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
}
