import type { DesignerApi as Designer } from '../../designer-api.ts';
import type { StorageType, Worksheet } from '../../core-internals.ts';
import { internals, workbookDefaultFont } from '../../core-internals.ts';
import { activeRanges, activeSheet } from '../base.ts';

export function clearContent(d: Designer): void {
  const sheet = activeSheet(d);
  for (const range of activeRanges(sheet)) {
    if (range.row < 0 || range.col < 0)
      sheet.clear(range.row, range.col, range.rowCount, range.colCount, 3, 1);
    else
      sheet.clear(range.row, range.col, range.rowCount, range.colCount, 3, 1);
  }
}

/* Trial (TASK 75 sweep): the Editing ▸ Clear commands leave a materialised "empty"
 * style record on every cleared cell (the reference Style serialised in full).
 * The `sheet.clear` API itself does NOT do this — the command applies it. */
export function clearedStyleRecord(sheet: Worksheet): Record<string, unknown> {
  const font =
    workbookDefaultFont(internals(sheet).parent) ?? '14.6667px Calibri';
  return {
    backColor: null,
    foreColor: null,
    hAlign: 3,
    vAlign: 0,
    font,
    themeFont: 'Body',
    formatter: null,
    borderLeft: null,
    borderTop: null,
    borderRight: null,
    borderBottom: null,
    locked: true,
    textIndent: null,
    wordWrap: null,
    showEllipsis: null,
    shrinkToFit: null,
    backgroundImage: null,
    cellType: null,
    backgroundImageLayout: null,
    tabStop: null,
    textDecoration: null,
    imeMode: 1,
    parentName: null,
    watermark: null,
    cellPadding: null,
    quotePrefix: null,
    diagonalDown: null,
    diagonalUp: null,
    isVerticalText: null,
    cellButtons: [],
    dropDowns: null,
    textOrientation: null,
    borderRadius: null,
  };
}
function materializeClearedStyles(
  d: Designer,
  storage: { row: number; col: number; rowCount: number; colCount: number },
): void {
  const sheet = activeSheet(d);
  const style = Object.assign(
    new d.gc.Spread.Sheets.Style(),
    clearedStyleRecord(sheet),
  );
  for (
    let row = storage.row;
    row < storage.row + Math.max(1, storage.rowCount);
    row++
  )
    for (
      let col = storage.col;
      col < storage.col + Math.max(1, storage.colCount);
      col++
    )
      sheet.setStyle(row, col, style);
}
export function clearAll(d: Designer): void {
  const sheet = activeSheet(d);
  // The all-storage mask combines flags not represented by a single enum member.
  for (const range of activeRanges(sheet))
    sheet.clear(
      range.row,
      range.col,
      range.rowCount,
      range.colCount,
      3,
      0xff as StorageType,
    );
  for (const range of activeRanges(sheet)) materializeClearedStyles(d, range);
}
export function clearFormat(d: Designer): void {
  const sheet = activeSheet(d);
  for (const range of activeRanges(sheet))
    sheet.clear(range.row, range.col, range.rowCount, range.colCount, 3, 4);
  for (const range of activeRanges(sheet)) materializeClearedStyles(d, range);
}
