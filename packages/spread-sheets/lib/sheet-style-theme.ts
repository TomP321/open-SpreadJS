import type { Worksheet } from './worksheet.ts';
import type { JsonRecord } from './serialization.ts';
import { Style, LineBorder } from './primitives.ts';
import { resolveThemeColor, splitThemeName, themeFromValue } from './themes.ts';

/** `true` when a resolved style colour value is a theme slot display name; the
 *  cheap prefix guard keeps the hot `getActualStyle` path free of regex work for
 *  ordinary colours (TASK 105). */
function _themeTokenName(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^(accent|text|background|hyperlink|followed)/i.test(value) &&
    splitThemeName(value) !== null
  );
}

export function resolveThemeSlots(sheet: Worksheet, result: Style): void {
  // TASK 105 (trial probe): the ACTUAL style resolves theme slot names through the
  // sheet's current colour scheme - `foreColor('accent 2')` resolves to `#ed7d31`, a
  // tinted name `accent 1 80` to its hex variant, while plain CSS colour names stay
  // verbatim (`yellow`, `beige`). The stored (getStyle) value keeps the raw token.
  const scheme =
    _themeTokenName(result.foreColor) || _themeTokenName(result.backColor)
      ? themeFromValue(sheet._themeValue())._colorsValue()
      : undefined;
  if (scheme) {
    if (_themeTokenName(result.foreColor))
      result.foreColor = scheme.getColor(String(result.foreColor));
    if (_themeTokenName(result.backColor))
      result.backColor = scheme.getColor(String(result.backColor));
  }
}

export function resolveThemeFont(
  sheet: Worksheet,
  result: Style,
  levels: JsonRecord[],
): void {
  /* TASK 90 round 4 (`.probe/t90/themefont.mjs`, `themefont2.mjs`, `themejson.mjs`, measured on
   * the trial): the resolved FAMILY comes from the MOST SPECIFIC cascade level that carries a
   * `fontFamily` or a `themeFont`. A level with a `themeFont` resolves its family THROUGH the
   * theme even when the same style also names an explicit family - `Body` gives the theme body
   * font name (Calibri), an unknown token passes through verbatim (`Heading` -> 'Heading',
   * 'Whatever' -> 'Whatever'), and the resolved token stays as the result's `themeFont`. When
   * the winning level supplies an explicit family instead, the result carries no themeFont at
   * all (trial: row `themeFont:Heading` + cell `Verdana` -> family Verdana, themeFont null).
   * That is why a default-style `13pt Trebuchet MS` resolves as `13pt Calibri` there: the
   * built-in default style carries `themeFont:'Body'`. */
  for (let i = levels.length - 1; i >= 0; i--) {
    const level = levels[i];
    const themeFont = level.themeFont;
    const hasFamily = level.fontFamily !== undefined && level.fontFamily !== '';
    const hasTheme = typeof themeFont === 'string' && themeFont !== '';
    if (!hasFamily && !hasTheme) continue;
    if (hasTheme) {
      result.themeFont = themeFont;
      result.fontFamily =
        themeFont === 'Body'
          ? (sheet._themeFonts?.()[1] ?? 'Calibri')
          : String(themeFont);
    } else {
      result.fontFamily = level.fontFamily;
      Object.assign(result, { themeFont: undefined }); // explicit family on the winning level: the trial reports no themeFont at all
    }
    break;
  }
}

/**
 * Replace the theme references of `backColor`/`foreColor` and of the border members of a
 * resolved style with the colours the sheet theme gives them (`resolveThemeColor`).
 */
export function resolveThemeReferences(sheet: Worksheet, result: Style): void {
  const palette = sheet._themePalette();
  for (const key of ['backColor', 'foreColor'] as const) {
    const value = (result as JsonRecord)[key];
    if (typeof value !== 'string') continue;
    const resolved = resolveThemeColor(value, palette);
    if (resolved) (result as JsonRecord)[key] = resolved;
  }
  for (const key of [
    'borderTop',
    'borderBottom',
    'borderLeft',
    'borderRight',
    'diagonalUp',
    'diagonalDown',
  ] as const) {
    const border = (result as JsonRecord)[key] as
      { color?: unknown } | undefined;
    if (
      !border ||
      typeof border !== 'object' ||
      typeof border.color !== 'string'
    )
      continue;
    const resolved = resolveThemeColor(border.color, palette);
    if (!resolved || resolved === border.color) continue;
    (result as JsonRecord)[key] = Object.assign(new LineBorder(), border, {
      color: resolved,
    });
  }
}
