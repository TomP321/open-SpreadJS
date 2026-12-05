import { VIEW } from './sheet-style-area.ts';
import type { Worksheet } from './worksheet.ts';
import type { JsonRecord } from './serialization.ts';
import { asRecord } from './object-access.ts';
import { Style } from './primitives.ts';
import { getActualStyle } from './sheet-style-actual.ts';

/**
 * The style record the reference product leaves behind when a FILL (Down/Up/Left/
 * Right) copies a neighbouring cell into a single selected cell (TASK 75 sweep,
 * black-box measured): the source cell's computed style, condensed — alignment and
 * imeMode defaults always materialise, the font stays only when it differs from the
 * sheet default (then `themeFont` goes), null-valued fields are dropped and
 * `locked`/`hidden` never appear.
 */
export function fillStyleRecord(
  sheet: Worksheet,
  row: number,
  col: number,
): JsonRecord {
  const computed = asRecord(getActualStyle(sheet, row, col)) as JsonRecord;
  const defaultFont = '14.6667px Calibri'; // TASK 90 round 2: the resolved default ignores the workbook ctor `font` option (`.probe/t90/rangefont-r1.json`)
  const record: JsonRecord = {};
  if (computed.backColor != null) record.backColor = computed.backColor;
  if (computed.foreColor != null) record.foreColor = computed.foreColor;
  record.hAlign = computed.hAlign ?? 3;
  record.vAlign = computed.vAlign ?? 0;
  if (computed.font != null && computed.font !== defaultFont)
    record.font = computed.font;
  else if (computed.themeFont != null) record.themeFont = computed.themeFont;
  record.imeMode = computed.imeMode ?? 1;
  if (computed.formatter != null) record.formatter = computed.formatter;
  for (const key of [
    'borderLeft',
    'borderTop',
    'borderRight',
    'borderBottom',
    'diagonalDown',
    'diagonalUp',
    'wordWrap',
    'showEllipsis',
    'shrinkToFit',
    'textIndent',
    'textDecoration',
    'textOrientation',
    'isVerticalText',
    // TASK 149 (ex/fc-alignment dir-rtl-official): the trial stores `textDirection` on the cell style.
    'textDirection',
    'cellType',
    'cellButtons',
    'watermark',
    'cellPadding',
    'quotePrefix',
  ])
    if (computed[key] != null) record[key] = computed[key];
  return record;
}
/**
 * TASK 138 (batteries `e-ctrl-d`/`e-ctrl-d-bold`/`e-ctrl-r`; TASK 139b probe `.probe/t139b/fill-official.json`
 * for the `fill` and `dragDrop` commands): the trial's fill copies what the source cell PAINTS WITH,
 * not only what it stores — the resolved style (the inherited row/column/default members included) is
 * written onto every target, so a fill over a row-level `vAlign:center` leaves the target bottom-aligned
 * like the source. A named-style reference stays a reference.
 */
export function resolvedStyleForCopy(
  sheet: Worksheet,
  row: number,
  col: number,
  area = VIEW,
): Style {
  const stored = sheet.getStyle(row, col, area);
  const copy = stored instanceof Style ? stored.clone() : new Style();
  if (stored && typeof stored === 'object' && !(stored instanceof Style))
    Object.assign(copy, stored);
  if (typeof stored === 'string') copy.name = stored;
  const actual = getActualStyle(sheet, row, col, area);
  for (const key of ['hAlign', 'vAlign', 'imeMode', 'themeFont'] as const)
    if (actual[key] !== undefined) copy[key] = actual[key];
  return copy;
}
