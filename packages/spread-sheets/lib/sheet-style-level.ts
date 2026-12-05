import type { Worksheet } from './worksheet.ts';
import type { JsonRecord } from './serialization.ts';
import { Style, composeFont, getFont } from './primitives.ts';

export function resolveStyleLevel(
  sheet: Worksheet,
  style: Style | string | undefined,
  seen = new Set<string>(),
): JsonRecord {
  if (!style) return {};
  const parentName =
    typeof style === 'string'
      ? style
      : typeof style.parentName === 'string'
        ? style.parentName
        : undefined;
  let parent: JsonRecord = {};
  if (parentName && !seen.has(parentName.toLowerCase())) {
    seen.add(parentName.toLowerCase());
    parent = resolveStyleLevel(
      sheet,
      sheet.getNamedStyle(parentName) ??
        sheet.parent?.getNamedStyle(parentName),
      seen,
    );
  }
  if (typeof style === 'string') return { ...parent };
  // `font` is a prototype accessor (TASK 79), invisible to Object.entries: read it through
  // `getFont` and merge the PARTS it parses into, so the cascade merges font parts and the
  // recomposition at the end of `getActualStyle` reports the shorthand the merged parts make.
  // TASK 90 (`.probe/t90/parse-r1.json`): the trial's actual style does exactly this — a cell
  // holding `font:'18pt'` resolves to `18pt Calibri` (family from the sheet default),
  // `font:'bold'` to `bold 14.6667px Calibri`, and a resolved style never reports a shorthand
  // without a size or a family. Copying the source shorthand over the resolved long-hands (the
  // pre-TASK 90 code) produced fragments like `12pt` / `bold`, and handing one to the canvas is
  // an invalid `font` value Chromium ignores: the cell is drawn in the previous font.
  const font = getFont(style);
  /* TASK 149b (reconciles TASK 90 and TASK 149, live official probes on BOTH paths): a style's
   * long-hand members are what the cascade merges. A stored `font` shorthand has already been
   * parsed into those members when it was set (TASK 79), so the merge below needs no re-parse
   * (TASK 90 `font:'18pt'` -> own `fontSize:'18pt'`, family completes from the default ->
   * `18pt Calibri`, `font:'Georgia'` -> `14.6667px Georgia`). What must pass through VERBATIM
   * is a font value the members cannot express — an unparseable/garbage string or a residual
   * shorthand (TASK 144) — the composition of the long-hands (`getFont`) differs from it then.
   * Re-parsing the COMPOSITION of a long-hand-only style (the pre-TASK 149 code, exposed once
   * the keyword classifier became case-insensitive) materialized phantom members: the trial's
   * actual style for `fontStyle:"Bold Italic"` reports `fontStyle:"Bold Italic"` and NO
   * `fontWeight` (ex/fc-font-style-bolditalic-ok). */
  const composed = composeFont(style);
  const rawFont = font !== undefined && font !== composed ? font : undefined;
  const own: JsonRecord = {};
  for (const [key, value] of Object.entries(style)) {
    // TASK 138 (`e-type-*-commit`): the typed value's automatic-format cache is NOT part of the
    // resolved style — the trial's `getActualStyle()` carries no `autoFormatter` (live probe:
    // `undefined`); only the cell's text/paint path uses it.
    if (
      value === undefined ||
      key === 'font' ||
      key === 'autoFormatter' ||
      key === '_autoFormatter'
    )
      continue;
    own[key] = value;
  }
  if (rawFont !== undefined) own.font = rawFont; // a value the members cannot express stays verbatim
  const merged = { ...parent, ...own };
  // TASK 136 (battery key ui-comment-date-copy): the trial's AutoFormatter cell slot carries
  // the effective number format (`formatCached`) without a `formatter` on the style — resolve
  // it into the cascade so getFormatter/getText see it, but never write it back as a formatter.
  // Only the PASTE slot (`autoFormatter`) resolves; the typed-value cache (`_autoFormatter`,
  // TASK 138) stays out of getFormatter like the trial. Both keys stay out of the actual style.
  const auto = (style as { autoFormatter?: unknown }).autoFormatter as
    { formatCached?: unknown } | undefined;
  if (
    merged.formatter === undefined &&
    auto &&
    typeof auto === 'object' &&
    typeof auto.formatCached === 'string'
  )
    merged.formatter = auto.formatCached;
  return merged;
}
