import { parseColor } from '../../colors.ts';
import { DEFAULT_COLOR_LIST } from './color-scheme-palettes.ts';

/**
 * Tint ladders measured from the trial's `getColor` (row = number of steps).
 * Values beyond the measured range fall back to a linear -60..60 ramp.
 */
const TINTS: Record<number, number[]> = {
  1: [0],
  2: [-24, 23],
  3: [-35, 0, 35],
  4: [-42, -14, 14, 42],
  5: [-47, -24, 0, 23, 46],
  6: [-50, -30, -9, 9, 30, 50],
  7: [-53, -35, -18, 0, 17, 35, 52],
  8: [-55, -39, -24, -7, 6, 23, 38, 54],
  9: [-56, -42, -28, -14, 0, 14, 28, 42, 56],
  10: [-58, -44, -31, -19, -6, 6, 18, 31, 43, 57],
  11: [-59, -47, -35, -24, -12, 0, 10, 23, 35, 46, 58],
  12: [-60, -49, -38, -27, -17, -6, 5, 16, 26, 37, 48, 59],
  13: [-60, -50, -40, -30, -19, -9, 0, 9, 19, 30, 40, 50, 60],
  16: [-62, -54, -46, -38, -29, -20, -13, -5, 4, 12, 19, 28, 37, 44, 53, 61],
  20: [
    -64, -57, -50, -43, -37, -30, -24, -17, -9, -4, 3, 9, 16, 23, 30, 36, 43,
    50, 56, 63,
  ],
};

function tintAt(index: number, steps: number): number {
  const row =
    TINTS[steps] ??
    Array.from({ length: steps }, (_, i) =>
      Math.round(-60 + (120 * i) / Math.max(1, steps - 1)),
    );
  return row[Math.min(row.length - 1, index)];
}

/** Apply a tint to an rgb token (`accent 1 -40` -> shade of accent 1); tokens pass through. */
function applyTint(base: string, tint: number): string {
  const rgba = parseColor(base);
  if (!rgba) return base;
  const target = tint >= 0 ? 255 : 0;
  const ratio = Math.abs(tint) / 100;
  const mixed = [0, 1, 2].map((i) =>
    Math.round(rgba[i] + (target - rgba[i]) * ratio),
  );
  return `rgb(${mixed.join(',')})`;
}

/**
 * Sceglie un colore della palette o una variante di tonalità senza richiedere un workbook.
 * @param {unknown} colorScheme - Tupla [ColorRule, colorTokens]; una lista vuota usa la palette predefinita.
 * @param {number} index - Posizione nella sequenza della palette a partire da zero.
 * @param {number | undefined} [count] - Numero di colori nella sequenza, usato per la gradazione delle tonalità (default 1).
 * @returns {string} - Token di un colore del tema o stringa di colore, non necessariamente un colore CSS risolto.
 */
export function getColor(
  colorScheme: unknown,
  index: number,
  count?: number,
): string {
  // The public scheme is a raw tuple; the array check is the existing validation boundary.
  const scheme = Array.isArray(colorScheme)
    ? (colorScheme as [number, string[]])
    : undefined;
  const rule = Number(scheme?.[0] ?? 0),
    list = scheme?.[1] ?? [];
  if (!list.length)
    return DEFAULT_COLOR_LIST[Math.abs(index) % DEFAULT_COLOR_LIST.length];
  const total = Math.max(1, Number(count ?? 0) || 1);
  const i = Math.max(0, Number(index) || 0);
  const len = list.length;
  const linear = rule >= 1;
  if (!linear) return list[i % len];
  const reversed = rule === 3 || rule === 4;
  const idx = reversed ? Math.max(0, total - 1 - i) : i;
  const across = rule === 2 || rule === 4;
  const base = list[across ? idx % len : 0];
  const steps = Math.floor(total / len) + 1;
  const tint = across
    ? tintAt(Math.floor(idx / len), steps)
    : tintAt(idx, total);
  return /(-?\d+(?:\.\d+)?)$/i.test(base)
    ? `${base} ${tint}`
    : applyTint(base, tint);
}
