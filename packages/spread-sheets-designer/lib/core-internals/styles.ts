import type { Worksheet, GCRoot, Style } from './contract-types.ts';
import type { GC } from '@mescius/spread-sheets';

/**
 * The active sheet's theme color scheme (the public `sheet.currentTheme().colors()`
 * surface, whose `getColor(name)` resolves accent/text names to `#RRGGBB`). Returns
 * `null` on a sheet whose theme has not loaded yet so the galleries fall back to the
 * base palette.
 */
export function themeColors(
  sheet: Worksheet,
): GC.Spread.Sheets.ColorScheme | null {
  const theme = sheet.currentTheme();
  if (!theme || typeof theme.colors !== 'function') return null;
  const colors: GC.Spread.Sheets.ColorScheme | undefined = theme.colors();
  return colors && typeof colors.getColor === 'function' ? colors : null;
}

/**
 * `Style` constructor as our core implements it: besides the contract's
 * positional parameters it accepts a single plain-options record.
 */
export function createStyle(
  gc: GCRoot,
  options: Record<string, unknown>,
): Style {
  // The core implements the extra record constructor overload, absent from the contract.
  const StyleConstructor = gc.Spread.Sheets.Style as (new (
    options: Record<string, unknown>,
  ) => Style) &
    typeof gc.Spread.Sheets.Style;
  return new StyleConstructor(options);
}

/** A fresh empty `Style` from the core the designer runs against (the gallery/paste paths build one and assign the record onto it). */
export function newStyle(gc: GCRoot): Style {
  return createStyle(gc, {});
}
