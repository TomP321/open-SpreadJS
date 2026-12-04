import type { Worksheet, GCRoot, Style } from './contract-types.ts';
import type { GC } from '@mescius/spread-sheets';

/**
 * The active sheet's theme color scheme (the public `sheet.currentTheme().colors()`
 * surface, whose `getColor(name)` resolves accent/text names to `#RRGGBB`). Returns
 * `null` on a sheet whose theme has not loaded yet so the galleries fall back to the
 * base palette.
 */
export function themeColors(sheet: Worksheet): GC.Spread.Sheets.ColorScheme | null {
  const theme = sheet.currentTheme();
  if (!theme || typeof theme.colors !== 'function') return null;
  const colors = theme.colors() as GC.Spread.Sheets.ColorScheme | undefined;
  return colors && typeof colors.getColor === 'function' ? colors : null;
}

/**
 * `Style` constructor as our core implements it: besides the contract's
 * positional parameters it accepts a single plain-options record.
 */
export function createStyle(gc: GCRoot, options: Record<string, unknown>): Style {
  const Ctor = gc.Spread.Sheets.Style as (new (options: Record<string, unknown>) => Style) & typeof gc.Spread.Sheets.Style;
  return new Ctor(options);
}

/** A fresh empty `Style` from the core the designer runs against (the gallery/paste paths build one and assign the record onto it). */
export function newStyle(gc: GCRoot): Style {
  return createStyle(gc, {});
}
