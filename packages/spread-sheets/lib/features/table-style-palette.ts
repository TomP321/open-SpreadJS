import { Style, LineBorder } from '../primitives.ts';
import { THEME_COLORS, THEME_COLORS_2013 } from './table-theme-data.ts';

let themedDocument: boolean | undefined;
/** The bundled theme stylesheet switches the palette to the Excel 2013 one. */
export function usingThemedDocument(): boolean {
  if (themedDocument !== undefined) return themedDocument;
  if (typeof document === 'undefined') return (themedDocument = false);
  themedDocument = !!document.querySelector(
    'link[href*="gc.spread.sheets"], style[data-vite-dev-id*="gc.spread.sheets"]',
  );
  return themedDocument;
}
export function resolveColor(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  const palette = usingThemedDocument() ? THEME_COLORS_2013 : THEME_COLORS;
  if (Object.hasOwn(palette, value)) return palette[value];
  if (Object.hasOwn(THEME_COLORS, value)) return THEME_COLORS[value];
  return value;
}

/** Resolves theme colour tokens against the active document palette. */
export function resolveThemeStyle(
  style: Style | undefined,
  palette?: Record<string, string>,
): Style | undefined {
  if (!style) return undefined;
  const result = Object.assign(new Style(), style);
  const color = (value: unknown) => {
    if (typeof value !== 'string' || !palette?.[value])
      return resolveColor(value);
    const base = value.replace(/ -?\d+(?:\.\d+)?$/, '');
    // Public built-in palette facts include the reference's quantized tints.
    for (const known of [THEME_COLORS, THEME_COLORS_2013])
      if (
        known[value] &&
        known[base] &&
        palette[base] &&
        known[base].toLowerCase() === palette[base].toLowerCase()
      )
        return known[value];
    return palette[value];
  };
  for (const key of ['backColor', 'foreColor'])
    if (typeof result[key] === 'string') result[key] = color(result[key]);
  for (const key of [
    'borderLeft',
    'borderRight',
    'borderTop',
    'borderBottom',
    'borderHorizontal',
    'borderVertical',
  ]) {
    // Style has open unknown slots; the border keys hold structural LineBorder values.
    const border = result[key] as LineBorder | undefined;
    if (!border) continue;
    const resolved = new LineBorder(String(color(border.color)), border.style);
    resolved.level = 20;
    result[key] = resolved;
  }
  return result;
}
