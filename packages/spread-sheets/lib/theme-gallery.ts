import { ColorScheme } from './theme-color-scheme.ts';
import { ThemeFont } from './theme-font.ts';
import { Theme } from './theme-class.ts';
import { COLOR_DATA } from './theme-color-data.ts';
import { FONT_DATA } from './theme-font-data.ts';
import {
  THEME_SCHEMES,
  COLOR_SCHEME_ORDER,
  FONT_SCHEME_ORDER,
} from './theme-gallery-order.ts';
import { staticThemeTable, Themes } from './theme-table.ts';

/**
 * Palette di colori predefinite e condivise, indicizzate per nome nella galleria (es. Office).
 * Crea uno schema di colori separato per le tue personalizzazioni.
 */
export const ThemeColors: Record<string, ColorScheme> = staticThemeTable();
for (const name of COLOR_SCHEME_ORDER)
  ThemeColors[name] = new ColorScheme(name, ...COLOR_DATA[name]);

/** Schemi di font predefiniti e condivisi, indicizzati per nome nella galleria. Crea uno schema separato per le tue personalizzazioni. */
export const ThemeFonts: Record<string, ThemeFont> = staticThemeTable();
for (const name of FONT_SCHEME_ORDER)
  ThemeFonts[name] = new ThemeFont(
    name,
    FONT_DATA[name][0],
    FONT_DATA[name][1],
  );

for (const [name, colors, fonts] of THEME_SCHEMES) {
  const theme = new Theme(
    name,
    ThemeColors[colors],
    FONT_DATA[fonts][0],
    FONT_DATA[fonts][1],
  );
  if (name === 'Default') Themes[name] = theme;
  else {
    theme.font(ThemeFonts[fonts]);
    Themes[name] = theme._asBuiltIn();
  }
}

/** Theme names in the order the reference designer's gallery lists them. */
export const THEME_ORDER: string[] = THEME_SCHEMES.map(([name]) => name);
