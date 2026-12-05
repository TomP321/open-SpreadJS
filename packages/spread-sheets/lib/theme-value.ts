import type { ThemeValue } from './theme-types.ts';
import { Theme } from './theme-class.ts';
import { Themes } from './theme-table.ts';
import { COLOR_KEYS, THEME_COLOR_NAMES } from './theme-color-keys.ts';

/* ------------------------------------------------- serialisation helpers */

/** The colour-scheme name of a serialised theme value. */
export function themeColorName(theme: ThemeValue | undefined | null): string {
  if (!theme) return 'Office';
  if (typeof theme === 'string') return theme;
  const colors = theme.themeColor as { name?: unknown } | undefined;
  return String(colors?.name ?? theme.name ?? 'Office');
}

/** Resolves a theme value to a `Theme`; built-in names give the shared instance. */
export function themeFromValue(theme: ThemeValue | undefined | null): Theme {
  if (typeof theme === 'string' || theme === undefined || theme === null) {
    return Themes[themeColorName(theme)] ?? Themes.Office;
  }
  return Theme.fromJSON(theme);
}

/** Resolved theme fonts: `[heading, body]`, Calibri fallback. */
export function themeFonts(
  theme: ThemeValue | undefined | null,
): [string, string] {
  const value = themeFromValue(theme);
  return [value._headingFont() || 'Calibri', value._bodyFont() || 'Calibri'];
}

/**
 * Palette for `parseColor`/`resolveColor`: the lower-case display names the
 * cell JSON uses (`'accent 1'`) map to the scheme's hex colours, so theme
 * references follow the workbook theme instead of the fixed default palette.
 */
export function themePalette(
  theme: ThemeValue | undefined | null,
): Record<string, string> {
  const colors = themeFromValue(theme)._colorsValue();
  const palette: Record<string, string> = {};
  for (const key of COLOR_KEYS)
    palette[THEME_COLOR_NAMES[key].toLowerCase()] = colors
      .css(key)
      .toLowerCase();
  return palette;
}
