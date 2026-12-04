import type { Worksheet } from '../worksheet.ts';
import { Events } from '../events.ts';

export function changed(sheet: Worksheet,
    row: number,
    col: number,
    sheetArea: number,
    propertyName: string,
    oldValue: unknown,
    newValue: unknown,
  ): void {
    sheet.parent?._renderer()?.invalidateCell(row, col);
    const type = row < 0 ? Events.ColumnChanged : col < 0 ? Events.RowChanged : Events.CellChanged;
    if (sheet.events.has(type) || sheet.parent?._hasEvent(type)) sheet._emit(type, {
      sheet: sheet,
      sheetName: sheet.sheetName,
      row,
      col,
      sheetArea,
      propertyName,
      oldValue,
      newValue,
      isUndo: sheet.parent?._isUndoing() ?? false,
    });
    sheet.slicers._onCellChanged(row, col);
    sheet.batch.invalidate();
}
