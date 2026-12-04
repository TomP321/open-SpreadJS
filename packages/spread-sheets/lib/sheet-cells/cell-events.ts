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
    let eventType: string;
    if (row < 0) eventType = Events.ColumnChanged;
    else if (col < 0) eventType = Events.RowChanged;
    else eventType = Events.CellChanged;
    if (sheet.events.has(eventType) || sheet.parent?._hasEvent(eventType)) sheet._emit(eventType, {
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
