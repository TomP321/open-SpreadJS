import type { Worksheet } from '../worksheet.ts';
import { type EventInfo, Events } from '../events.ts';

export function axisInfo(sheet: Worksheet,
    axis: 'row' | 'col',
    index: number,
    sheetArea: number,
    propertyName: string,
    oldValue: unknown,
    newValue: unknown,
    amount?: number,
    changing = false,
  ): EventInfo {
    // TASK 134 battery 6 (`batt6.addRows`, `batt6.setRowVisible`): the trial's Changing args
    // carry `newValue` before `oldValue`, then `cancel`, then `count` — and no `isUndo`; the
    // Changed args carry `isUndo` (visibility: after `oldValue`; rows/columns: after `oldValue`,
    // before `count`).
    const info: EventInfo = {
      sheet: sheet,
      sheetName: sheet.sheetName,
      [axis]: index,
      sheetArea,
      propertyName,
      newValue,
      oldValue,
    };
    if (changing) info.cancel = false;
    else info.isUndo = sheet.parent?._isUndoing() ?? false;
    if (amount !== undefined) info.count = amount;
    return info;
}

export function axisChanged(sheet: Worksheet,
    axis: 'row' | 'col',
    index: number,
    area: number,
    property: string,
    old: unknown,
    value: unknown,
    amount?: number,
  ): void {
    sheet._emit(
      axis === 'row' ? Events.RowChanged : Events.ColumnChanged,
      sheet.axisInfo(axis, index, area, property, old, value, amount),
    );
    sheet.invalidateLayout();
}
