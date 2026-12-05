import type { ColorSchemeKey } from './theme-types.ts';
import { COLOR_KEYS } from './theme-color-keys.ts';
import { rgbToHex, parseHex, tintColor } from './theme-color-conversion.ts';

/**
 * Resolve a theme colour REFERENCE through a sheet palette (`'Accent 1'`, `'Text 2 60'` ->
 * lower-case `#RRGGBB`); `undefined` when the value is not a theme reference, so callers keep
 * their own value untouched. TASK 107 (measured on the trial): a cell whose stored style is
 * `{"backColor":"Accent 1 80"}` READS back as `#ddebf7` — the reference is resolved through the
 * sheet theme by the accessors and by `getActualStyle`, while `getStyle` and the workbook JSON
 * keep the name. Plain colours (`'#FF0000'`, `'red'`) are NOT references and stay verbatim.
 */
export function resolveThemeColor(
  value: unknown,
  palette: Record<string, string>,
): string | undefined {
  const text = String(value ?? '').trim();
  const flat = text.toLowerCase().replace(/\s+/g, ' ');
  const match =
    /^(background 1|background 2|text 1|text 2|accent [1-6]|followed hyperlink|hyperlink)(?: (-?\d+(?:\.\d+)?))?$/.exec(
      flat,
    );
  if (!match) return undefined;
  const base = palette[match[1]];
  if (!base) return undefined;
  const tint = Number(match[2] ?? 0);
  if (!tint) return base;
  return rgbToHex(tintColor(parseHex(base), tint)).toLowerCase();
}

/** `'Accent 1 80'` -> `['accent1', 80]`; `null` for anything else. */
export function splitThemeName(name: string): [ColorSchemeKey, number] | null {
  const match =
    /^(background\s+[12]|text\s+[12]|accent\s+[1-6]|followed\s+hyperlink|hyperlink)(?:\s+(-?\d+(?:\.\d+)?))?$/i.exec(
      String(name ?? '').trim(),
    );
  if (!match) return null;
  const flat = match[1].toLowerCase().replace(/\s+/g, '');
  const key = COLOR_KEYS.find((candidate) => candidate.toLowerCase() === flat);
  return key ? [key, Number(match[2] ?? 0)] : null;
}
