import type { Style } from './primitive-style.ts';
import type { FontParts } from './style-font-types.ts';
import { parseFontParts } from './style-font-parse.ts';
import { composeFont, fontPartsSnapshot } from './style-font-compose.ts';

// assigned styles stay in V8 fast mode — the per-instance accessor we used to define forced every
// Style into dictionary mode and cost ~3 extra objects per styled cell). The WeakMap only remembers
// the original string when re-composing it from the parsed parts would not reproduce it exactly
// (unparseable values or unusual part order); the canonical `style<weight><size> <family>` order
// round-trips, so those styles get no WeakMap entry at all.
const fonts = new WeakMap<Style, { value: unknown; parts?: FontParts }>();
/** Forget any remembered raw shorthand so the style reports the composition of its current parts
 *  (what the trial's resolved/actual styles always do). A value the parser could not express stays
 *  verbatim. */
export function recomposeFont(style: Style): void {
  const cached = fonts.get(style);
  if (cached && !cached.parts) return;
  fonts.delete(style);
}
export function setFont(style: Style, value: unknown): void {
  const parsed = parseFontParts(value);
  if (!parsed) {
    // Nothing the four members can express: a non-string, `''`, a CSS-wide keyword — or (TASK 144,
    // battery `fontSize`) a garbage string the parser now rejects (`[object Object]pt`). Remembered
    // verbatim, `getFont` hands it back unchanged. TASK 90 (`clear-undefined` probe): the trial
    // clears the font members a MISSING/empty value cannot carry, so parts a style holds must not
    // survive it — the own slots go to `undefined`, which is what the trial reports for them.
    // A garbage string is different (TASK 144): the trial's battery record keeps BOTH the verbatim
    // `font` and the existing members (official `{"font":"[object Object]pt","fontSize":…}`), so
    // only the empty/absent spellings clear.
    const isGarbageString = typeof value === 'string' && Boolean(value.trim());
    if (!isGarbageString)
      for (const key of [
        'fontStyle',
        'fontWeight',
        'fontSize',
        'fontFamily',
      ] as const)
        if (Object.hasOwn(style, key)) style[key] = undefined;
    fonts.set(style, { value });
    return;
  }
  const { parts, residual } = parsed;
  // TASK 79: a shorthand only clears parts the style actually carries (own properties), so a
  // plain `font = '12px Arial'` leaves the shape at the members it sets instead of materialising
  // undefined slots per style (the 100k-styles benchmark).
  const assign: Record<string, unknown> = {
    fontSize: parts.fontSize,
    fontFamily: parts.fontFamily,
  };
  if (parts.fontStyle !== undefined || Object.hasOwn(style, 'fontStyle'))
    assign.fontStyle = parts.fontStyle;
  if (parts.fontWeight !== undefined || Object.hasOwn(style, 'fontWeight'))
    assign.fontWeight = parts.fontWeight;
  Object.assign(style, assign);
  const snapshot = fontPartsSnapshot(style);
  // Only values the four parts cannot represent keep their original string (`12px/1.4 Arial`);
  // everything else follows the parts, like the trial (`bold italic 12px Arial` ->
  // `italic bold 12px Arial`), so any long-hand change rebuilds the shorthand.
  if (!residual) fonts.delete(style);
  else fonts.set(style, { value, parts: snapshot });
}
const FONT_MEMBERS = [
  'fontStyle',
  'fontWeight',
  'fontSize',
  'fontFamily',
] as const;

export function getFont(style: Style): unknown {
  const cached = fonts.get(style);
  if (cached) {
    // A value the parser cannot express (`undefined`, `''`, a CSS-wide keyword, a non-string) is
    // reported unchanged; a parsed one only as long as the members still say the same thing.
    if (!cached.parts) return cached.value;
    if (FONT_MEMBERS.every((key) => style[key] === cached.parts![key]))
      return cached.value;
  }
  return composeFont(style);
}
