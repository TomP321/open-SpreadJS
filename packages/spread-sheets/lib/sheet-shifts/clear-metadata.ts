import type { Worksheet } from '../worksheet.ts';
import type { AreaData } from '../sheet-common.ts';
import { Range, Style } from '../primitives.ts';
import { StorageType, VIEW } from './enums.ts';

export function clearRangeMetadata(
  sheet: Worksheet,
  data: AreaData,
  range: Range,
  row: number,
  col: number,
  area: number,
  storageType: number,
): void {
  if (storageType & StorageType.style) {
    if (col === -1)
      for (const r of data.rowStyles.keys())
        if (range.contains(r, 0)) data.rowStyles.delete(r);
    if (row === -1)
      for (const c of data.colStyles.keys())
        if (range.contains(0, c)) data.colStyles.delete(c);
    if (row === -1 && col === -1)
      data.defaultStyle = Object.assign(new Style(), { themeFont: 'Body' });
  }
  if (
    area === VIEW &&
    storageType & StorageType.style &&
    sheet.validationRecords.length
  )
    sheet._removeValidatorRanges(range);
  if (area === VIEW && storageType & StorageType.comment) {
    for (const comment of sheet.comments.all())
      if (range.contains(comment.rowIndex(), comment.colIndex()))
        sheet.comments.remove(comment.rowIndex(), comment.colIndex());
    sheet.threadedComments.clear(range);
  }
  if (storageType & StorageType.axis) {
    if (col === -1) {
      sheet._rowLayout(area).reset(range.row, range.rowCount);
      for (const r of sheet.axisMetadata('row', area).keys())
        if (r >= range.row && r < range.row + range.rowCount)
          sheet.axisMetadata('row', area).delete(r);
    }
    if (row === -1) {
      sheet._columnLayout(area).reset(range.col, range.colCount);
      for (const c of sheet.axisMetadata('col', area).keys())
        if (c >= range.col && c < range.col + range.colCount)
          sheet.axisMetadata('col', area).delete(c);
    }
  }
}
