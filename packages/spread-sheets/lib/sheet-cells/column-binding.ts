import type { Worksheet } from '../worksheet.ts';
import { getPath } from '../features/binding.ts';
import { GC } from '../generated/enums.ts';

const { SheetArea } = GC.Spread.Sheets;
const VIEW = SheetArea.viewport;

/** IColumn binding record (`IColumn`/`IColumnBindingInfo` in the contract). */
export interface SheetColumnBinding {
  name: string;
  displayName?: string;
  formatter?: string;
  cellType?: unknown;
  visible?: boolean;
  size?: number | string;
  value?: (item: unknown) => unknown;
}

/** The value a bound column shows for a record (TASK 132 trial `t132-b5`). */
export function boundValue(sheet: Worksheet, row: number, column: SheetColumnBinding): unknown {
    const record = sheet.source?.[row];
    if (record === undefined) return null;
    if (typeof column.value === 'function') return column.value(record) ?? null;
    return getPath(record, column.name) ?? null;
}

export function bindColumns(sheet: Worksheet, columns: SheetColumnBinding[]): void {
    sheet.boundColumns.clear(); columns.forEach((column, index) => sheet.boundColumns.set(index, column));
    sheet.setColumnCount(columns.length); sheet.loadBinding();
}

export function loadBinding(sheet: Worksheet): void {
    sheet.suspendPaint(); sheet.suspendDirty();
    try {
      for (const [col, column] of sheet.boundColumns) {
        if (col >= sheet.getColumnCount()) continue;
        // Trial `t132-s2b`: a hidden bound column takes width 0 (its binding `size`
        // is kept for serialization); string sizes (`'1*'`, `'auto'`) are ignored.
        if (column.visible === false) {
          // The layout keeps the binding size; a hidden column only reports width 0
          // (`AxisLayout.size`), like the trial (probe `t132-s1`: json `size: 150`, live width 0).
          sheet.setColumnVisible(col, false);
        } else {
          if (typeof column.size === 'number') sheet.setColumnWidth(col, column.size);
          if (column.visible === true) sheet.setColumnVisible(col, true);
        }
        // Trial `t132-j1`: the binding formatter materializes as the column's style
        // (the trial serializes it as `data.columnDataArray`), so every row of the
        // column — with or without data — resolves it (probe `t132-b8`).
        if (column.formatter !== undefined) sheet._setStyleProperty(-1, col, 'formatter', column.formatter, VIEW);
      }
      sheet.batch.invalidate(true);
    } finally { sheet.resumeDirty(); sheet.resumePaint(); }
}
