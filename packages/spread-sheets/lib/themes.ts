/*
 * Workbook themes: `Theme`, `ColorScheme`, `ThemeFont` and the built-in
 * `Themes` / `ThemeColors` / `ThemeFonts` tables, plus the helpers that turn a
 * theme value into fonts or a colour palette. Contract: the public d.ts of
 * @mescius/spread-sheets 19.2.5 together with the trial's public runtime
 * surface (`sheet.currentTheme()`, `ThemeColors.Office.toJSON()`, …) — no
 * vendor source was inspected.
 *
 * Colours inside a serialised theme use the `{a,r,g,b}` channel record the
 * trial writes; `getColor` resolves display names such as `'Accent 1 80'`
 * (theme colour plus a percentage tint) to a hex string.
 */

export type {
  ColorSchemeKey,
  ColorRGBA,
  ThemeValue,
  ScriptTypeface,
} from './theme-types.ts';
export { THEME_COLOR_NAMES } from './theme-color-keys.ts';
export { rgbToHex, tintColor } from './theme-color-conversion.ts';
export { resolveThemeColor, splitThemeName } from './theme-color-reference.ts';
export { ColorScheme } from './theme-color-scheme.ts';
export { ThemeFont } from './theme-font.ts';
export { Theme } from './theme-class.ts';
export { ThemeColors, ThemeFonts, THEME_ORDER } from './theme-gallery.ts';
export { Themes } from './theme-table.ts';
export {
  themeColorName,
  themeFromValue,
  themeFonts,
  themePalette,
} from './theme-value.ts';
