import { Range } from './primitives.ts';
import { Events } from './events.ts';
import { CopyToOptions } from './interaction-constants.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionMoveDragMethods = {
  move(source: Range, dr: number, dc: number): void {
    const s = this.view.sheet!;
    if (!dr && !dc) return;
    const row = Math.max(
        0,
        Math.min(s.getRowCount() - source.rowCount, source.row + dr),
      ),
      col = Math.max(
        0,
        Math.min(s.getColumnCount() - source.colCount, source.col + dc),
      );
    const info = {
      sheet: s,
      sheetName: s.name(),
      fromRow: source.row,
      fromCol: source.col,
      toRow: row,
      toCol: col,
      rowCount: source.rowCount,
      colCount: source.colCount,
      cancel: false,
    };
    s._emit(Events.DragDropBlock, info);
    if (info.cancel) return;
    this.undoableMutation(
      'dragDrop',
      [source, new Range(row, col, source.rowCount, source.colCount)],
      () =>
        s.moveTo(
          source.row,
          source.col,
          row,
          col,
          source.rowCount,
          source.colCount,
          CopyToOptions.all,
        ),
    );
    s._userSetSelection(row, col, source.rowCount, source.colCount);
    s._emit(Events.DragDropBlockCompleted, info);
  },
} satisfies ThisType<InteractionState>;
