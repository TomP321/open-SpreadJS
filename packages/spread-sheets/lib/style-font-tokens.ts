/* TASK 90 (measured black-box, `.probe/t90/parse-r1.json` + `.probe/t90/fonts-r1.json`): the trial
 * parses PARTIAL shorthands too — `'18pt'` fills `fontSize`, `'Georgia'` fills `fontFamily`,
 * `'bold'` fills `fontWeight` — and its `font` getter / `toJSON().font` is always the canonical
 * composition of the current long-hand parts (`'bold italic 12pt Arial'` reads back
 * `'italic bold 12pt Arial'`, a multi-word family is quoted: `'14.6667px \'Segoe UI\''`).
 * The old one-shot regex only understood `<size> <family>`, so every ribbon font command left a
 * family-less (`'12pt'`) or size-less (`'bold'`) shorthand; handed to the canvas it is an invalid
 * `font` value, which Chromium silently ignores and the cell is drawn in the previous font
 * (usually the 10px default) — the user's "the font falls back to a default" / "bold glitches". */
export const FONT_SIZE_TOKEN = /\d+(?:\.\d+)?(?:px|pt|pc|em|rem|%|ex)/;
/* TASK 149 (ex/fc font-style-* official probes): the trial's Format Cells dialog stores the combo
 * DISPLAY strings verbatim (`fontStyle:'Italic'`, `'Bold Italic'`), so keyword classification must
 * not be case-sensitive — the interned token keeps its original case for serialization parity. */
export const ITALIC_KEYWORD = /^(?:italic|oblique)$/i;
export const WEIGHT_KEYWORD = /^(?:bold|bolder|lighter|[1-9]00)$/i;
export const FONT_KEYWORD =
  /^(?:italic|oblique|small-caps|bold|bolder|lighter|normal|[1-9]00)$/i;
/* TASK 144: name-only shorthands materialise as `fontFamily` only when every token can
 * spell a font name (letters/digits/spaces/quotes/hyphens…); program garbage
 * (`[object Object]pt`) stays an unparsable shorthand the trial keeps verbatim. */
export const FONT_FAMILY_TOKEN =
  /^[\p{L}\p{N}][\p{L}\p{N}\p{M} .,'"&()+\-_]*$/u;
// CSS-wide keywords are not a family name: the trial splinters them over every font member
// (`inherit` -> six `inherit` slots); we keep such a value verbatim instead, which is what a
// canvas can still work with and what keeps `font: 'inherit'` a single member.
export const CSS_WIDE_KEYWORD =
  /^(?:inherit|initial|unset|revert|revert-layer)$/i;
