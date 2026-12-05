import { Range } from './primitives.ts';
import { Events } from './events.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionResizeRecordsMethods = {
  /** Pointer position over a table resize handle (drawn by the renderer). */
  tableHandleHit(x: number, y: number): { name: string } | null {
    for (const handle of this.view._tableHandles) {
      if (
        x >= handle.x - 3 &&
        x <= handle.x + handle.size + 3 &&
        y >= handle.y - 3 &&
        y <= handle.y + handle.size + 3
      )
        return handle;
    }
    return null;
  },
  recordTableResize(name: string, previous: Range, next: Range): void {
    const s = this.view.sheet!;
    let first = true;
    this.view.workbook.commandManager().register('_userTableResize', {
      canUndo: true,
      execute: (_ctx, _options, undo) => {
        if (first) {
          first = false;
          return true;
        }
        const table = s.tables.findByName(name);
        if (!table) return true;
        table._resize(undo ? previous : next);
        s._invalidate();
        return true;
      },
    });
    this.view.workbook.commandManager().execute({ cmd: '_userTableResize' });
  },
  recordResize(
    row: boolean,
    index: number,
    previous: number,
    next: number,
  ): void {
    if (previous === next) return;
    const s = this.view.sheet!,
      event = row ? Events.RowHeightChanged : Events.ColumnWidthChanged;
    const info = {
      sheet: s,
      sheetName: s.name(),
      [row ? 'rowList' : 'colList']: [index],
      header: false,
    };
    s._emit(event, info);
    let first = true;
    this.view.workbook.commandManager().register('_userResize', {
      canUndo: true,
      execute: (_ctx, _options, undo) => {
        if (first) {
          first = false;
          return true;
        }
        if (row) s.setRowHeight(index, undo ? previous : next);
        else s.setColumnWidth(index, undo ? previous : next);
        s._emit(event, info);
        return true;
      },
    });
    this.view.workbook.commandManager().execute({ cmd: '_userResize' });
  },
} satisfies ThisType<InteractionState>;
