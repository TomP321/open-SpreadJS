import type { Worksheet } from '../worksheet.ts';
import { Events } from '../events.ts';

export function _autoExpandTables(sheet: Worksheet, row: number, col: number, previousValue?: unknown): void {
    void previousValue;
    for (const table of sheet.tables.all()) {
      if (!table.allowAutoExpand()) continue;
      const data = table.dataRange();
      const insideColumns = col >= data.col && col < data.col + data.colCount;
      const insideRows = row >= data.row && row < data.row + data.rowCount;
      if (insideColumns && row === data.row + data.rowCount) {
        table._grow(1, 0);
        const info = { sheet: sheet, sheetName: sheet.name(), table };
        sheet._emit(Events.TableRowsChanged, info);
      }
      if (insideRows && col === data.col + data.colCount) {
        const lastColumn = table.columns.length;
        table._grow(0, 1);
        table.setColumnName(lastColumn, `Column${lastColumn + 1}`);
        const info = { sheet: sheet, sheetName: sheet.name(), table };
        sheet._emit(Events.TableColumnsChanged, info);
      }
    }
}
