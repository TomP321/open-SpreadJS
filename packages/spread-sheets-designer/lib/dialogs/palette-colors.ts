import type { GCRoot } from '../core-internals.ts';

/* ---------------- shared colour picker widgets (task 43) ----------------
 * The trial's Color dropdowns (Font/Border/Pattern Color) and the Fill tab's inline palette
 * show the same grid: a theme row (Background 1, Text 1, Background 2, Text 2, Accent 1..6),
 * five tint rows (+/- percent), and the ten standard colours. Selecting a swatch writes its
 * display name ('Accent 1', 'Background 2 -50') or the hex string for the standard row —
 * the exact tokens the trial stores in backColor/foreColor, which the core themes resolve. */
export const STANDARD_COLORS = [
  '#C00000',
  '#FF0000',
  '#FFC000',
  '#FFFF00',
  '#92D050',
  '#00B050',
  '#00B0F0',
  '#0070C0',
  '#002060',
  '#7030A0',
];

const TINT_ROWS = [
  [-5, 50, -10, 80],
  [-15, 35, -25, 60],
  [-25, 25, -50, 40],
  [-35, 15, -75, -25],
  [-50, 5, -90, -50],
];

/** Row 0 theme names, tint rows repeat them with ' <percent>' suffix, then the standard row. */
const PALETTE_BASE = [
  'Background 1',
  'Text 1',
  'Background 2',
  'Text 2',
  'Accent 1',
  'Accent 2',
  'Accent 3',
  'Accent 4',
  'Accent 5',
  'Accent 6',
];

export const PALETTE_ROWS: string[][] = [
  PALETTE_BASE,
  ...TINT_ROWS.map((tints) =>
    PALETTE_BASE.map((name, i) => `${name} ${tints[Math.min(i, 3)]}`),
  ),
  STANDARD_COLORS,
];

/** Any CSS color for a palette display name: the core resolves 'Accent 1 80'-style theme
 * tokens through ThemeColors.Office; hex strings pass through. */
export function paletteColor(gc: GCRoot, name: string): string {
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(name)) return name;
  try {
    const schemes = gc.Spread.Sheets.ThemeColors;
    const resolved = schemes.Office?.getColor(name);
    if (resolved) return resolved;
  } catch {
    /* fall through */
  }
  return /^#/.test(name) ? name : '#000000';
}
