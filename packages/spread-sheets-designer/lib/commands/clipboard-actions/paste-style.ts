import type { GCRoot, Style, Worksheet } from '../../core-internals.ts';
import { internals, newStyle, recordView } from '../../core-internals.ts';

/** True for properties that describe a cell border (used by "All except borders"). */
const BORDER_KEY = /^(border|diagonal)/i;

/** Style properties the trial keeps on top of the materialised record when a Paste command
 *  keeps the SOURCE formatting (TASK 75 r5 `.probe/t75r5/p10.json`: `font`, `locked` and
 *  `hidden` appear there and `themeFont` does not). */
const SOURCE_FORMAT_KEYS = [
  'font',
  'fontSize',
  'fontStyle',
  'fontWeight',
  'fontFamily',
  'textDecoration',
  'locked',
  'hidden',
];

/**
 * The style the trial's Paste commands leave in the target cell: the source cell's COMPUTED
 * style materialised as a record — the same shape a Fill writes (defaults `hAlign:3`, `vAlign:0`,
 * `themeFont:"Body"`, `imeMode:1` always appear, an explicit `font` only when it differs from the
 * sheet default), plus the source's own properties. Measured for every Paste Options mode in
 * `.probe/t75r5/p10.json`.
 */
function pasteStyleRecord(
  sourceSheet: Worksheet,
  row: number,
  col: number,
  sourceFormatting: boolean,
): Record<string, unknown> {
  const record = { ...internals(sourceSheet)._fillStyleRecord(row, col) };
  if (!sourceFormatting) return record;
  const actual = recordView(sourceSheet.getActualStyle(row, col));
  delete record.themeFont;
  for (const key of SOURCE_FORMAT_KEYS)
    if (actual[key] !== undefined && actual[key] !== null)
      record[key] = actual[key];
  return record;
}

/** Writes the materialised record with the source cell's explicit properties merged on top. */
export function pasteStyleOnto(
  targetSheet: Worksheet,
  sourceSheet: Worksheet,
  sr: number,
  sc: number,
  tr: number,
  tc: number,
  sourceFormatting: boolean,
  dropBorders: boolean,
  gc: GCRoot,
): void {
  const record = pasteStyleRecord(sourceSheet, sr, sc, sourceFormatting);
  const raw = recordView(sourceSheet.getStyle(sr, sc));
  if (raw)
    for (const key of Object.keys(raw))
      if (raw[key] !== undefined) record[key] = raw[key];
  // "All except borders" (trial: the materialised record without any border property, and the
  // target's OWN borders stay — TASK 61's paired measurement).
  if (dropBorders)
    for (const key of Object.keys(record))
      if (BORDER_KEY.test(key)) delete record[key];
  const existing = dropBorders
    ? recordView(targetSheet.getStyle(tr, tc))
    : null;
  const style = newStyle(gc);
  Object.assign(style, existing ?? {}, record);
  targetSheet.setStyle(tr, tc, style);
}

/** Copies the allowed properties of `source` on top of the target's own style. */
export function mergeStyle(
  targetSheet: Worksheet,
  row: number,
  col: number,
  source: unknown,
  keep: (key: string) => boolean,
): void {
  if (!source) return;
  // Clipboard cells supply style objects through the generic snapshot value.
  const sourceStyle = source as Record<string, unknown>;
  const keys = Object.keys(sourceStyle).filter(keep);
  /* Trial (TASK 75 r5): a number-format-only paste of a cell without a formatter leaves NO style
   * record at all — ours materialised an empty `{}`. */
  if (!keys.length) return;
  const existing = targetSheet.getStyle(row, col);
  // Retain the runtime style constructor (not necessarily the base Style class);
  // Function on Object.constructor does not express its construct signature.
  const merged =
    existing?.clone?.() ?? new (sourceStyle.constructor as new () => Style)();
  const mergedRecord = recordView(merged);
  for (const key of keys) mergedRecord[key] = sourceStyle[key];
  targetSheet.setStyle(row, col, merged);
}
