import type { FontParts } from './style-font-types.ts';
import { internFontPart } from './style-font-intern.ts';
import {
  FONT_SIZE_TOKEN,
  ITALIC_KEYWORD,
  WEIGHT_KEYWORD,
  FONT_KEYWORD,
  FONT_FAMILY_TOKEN,
  CSS_WIDE_KEYWORD,
} from './style-font-tokens.ts';
import { quoteFontFamily } from './style-font-family.ts';

/**
 * Splits a CSS font shorthand into the trial's four long-hand parts.
 * `residual` is true when the value carries something the four parts cannot represent (a
 * `/line-height` or an unrecognised pre-size token), in which case the caller must keep the
 * original string so a workbook round-trip cannot lose it.
 */
/** Classifies the pre-size keyword run of a shorthand into the style/weight members. A lone
 *  `normal` is a weight (that is how the trial composes a bold-off cell: `normal 20pt Calibri`);
 *  a second one fills the style slot too (`normal normal 11pt Calibri`). */
function assignFontKeywords(parts: FontParts, tokens: string[]): void {
  for (const token of tokens) {
    if (token === 'small-caps') continue;
    if (ITALIC_KEYWORD.test(token)) parts.fontStyle = internFontPart(token);
    else if (WEIGHT_KEYWORD.test(token))
      parts.fontWeight = internFontPart(token);
    else if (parts.fontWeight === undefined)
      parts.fontWeight = internFontPart(token);
    else parts.fontStyle = internFontPart(token);
  }
}

const fontParseCache = new Map<
  string,
  { parts: FontParts; residual: boolean } | undefined
>();
export function parseFontParts(
  value: unknown,
): { parts: FontParts; residual: boolean } | undefined {
  if (typeof value !== 'string') return undefined;
  // TASK 119: pure memo — the renderer re-derives the same handful of shorthands millions of
  // times per large-sheet paint; the parsed parts are interned and never mutated by callers.
  if (fontParseCache.has(value)) return fontParseCache.get(value);
  const parsed = parseFontPartsUncached(value);
  if (fontParseCache.size > 8192) fontParseCache.clear();
  fontParseCache.set(value, parsed);
  return parsed;
}
function parseFontPartsUncached(
  value: string,
): { parts: FontParts; residual: boolean } | undefined {
  if (typeof value !== 'string') return undefined;
  const text = value.trim();
  if (!text) return undefined;
  const size = FONT_SIZE_TOKEN.exec(text);
  if (!size) {
    const tokens = text.split(/\s+/);
    if (tokens.some((token) => CSS_WIDE_KEYWORD.test(token))) return undefined;
    if (tokens.every((token) => FONT_KEYWORD.test(token))) {
      const parts: FontParts = {};
      assignFontKeywords(parts, tokens);
      return { parts, residual: false };
    }
    /* TASK 144 (battery `fontSize`: the trial wrote NO `fontFamily` for the garbage
     * shorthand `[object Object]pt`): a name-only shorthand is only a family when its
     * tokens can actually spell font names — `[`/`]`/`(`/`)` never occur in one, so an
     * unparsable payload stays verbatim instead of materialising a bogus `fontFamily`. */
    if (tokens.every((token) => FONT_FAMILY_TOKEN.test(token)))
      return { parts: { fontFamily: internFontPart(text) }, residual: false };
    return undefined;
  }
  const before = text.slice(0, size.index).trim();
  let after = text.slice(size.index + size[0].length).trim();
  const parts: FontParts = { fontSize: internFontPart(size[0]) };
  let residual = false;
  // `/1.4` line-height: the trial keeps it as its own `lineHeight` member, which the four
  // long-hands cannot express.
  if (after.startsWith('/')) {
    const lineHeight = /^\/\s*[\d.]+/.exec(after);
    if (lineHeight) {
      residual = true;
      after = after.slice(lineHeight[0].length).trim();
    }
  }
  const family: string[] = [];
  const keywords: string[] = [];
  for (const token of before ? before.split(/\s+/) : []) {
    if (FONT_KEYWORD.test(token)) keywords.push(token);
    else family.push(token);
  }
  assignFontKeywords(parts, keywords);
  // Trial measurement (`.probe/t90/odd-r1.json`, `.probe/t90/family-r1.json`): only the name run
  // that FOLLOWS the size is stored quoted (`11pt Calibri Light` -> `'Calibri Light'`,
  // `12pt Georgia bold` -> `'Georgia bold'`), while a name collected from the pre-size tokens is
  // stored as written (`0bold 11px Calibri` -> `0bold Calibri`), and a value with no size at all
  // keeps whatever the caller wrote (`Segoe UI`). The composition quotes it in every case
  // (`14.6667px 'Segoe UI'`), which is what the canvas and the ribbon read.
  if (after) family.push(quoteFontFamily(after));
  if (family.length) parts.fontFamily = internFontPart(family.join(' '));
  return { parts, residual };
}
