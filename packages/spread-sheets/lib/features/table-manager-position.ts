import { Range } from '../primitives.ts';
import { Events } from '../events.ts';
import type { TableManagerState } from './table-manager-state.ts';
import type { Table } from './table-model.ts';

export function managerResize(manager: TableManagerState, table: Table | string, range: Range): void {
    const target = typeof table === 'string' ? manager.findByName(table) : table;
    if (!target) return;
    const info = {
      sheet: manager.sheet,
      sheetName: manager.sheet.name(),
      table: target,
      newRange: new Range(range.row, range.col, range.rowCount, range.colCount),
      cancel: false,
    };
    manager.sheet._emit(Events.TableResizing, info);
    if (info.cancel) return;
    target._resize(range);
    manager.sheet._tablesChanged();
    manager.sheet._emit(Events.TableResized, info);
  }

export function managerMove(manager: TableManagerState, table: Table | string, row: number, column: number): void {
    const target = typeof table === 'string' ? manager.findByName(table) : table;
    if (!target) return;
    const current = target.range();
    const info = {
      sheet: manager.sheet,
      sheetName: manager.sheet.name(),
      table: target,
      newRange: new Range(row, column, current.rowCount, current.colCount),
      cancel: false,
    };
    manager.sheet._emit(Events.TableResizing, info);
    if (info.cancel) return;
    target._move(row, column);
    manager.sheet._tablesChanged();
    manager.sheet._emit(Events.TableResized, info);
  }
