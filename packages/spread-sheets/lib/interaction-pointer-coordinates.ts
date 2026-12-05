import type { Cell } from './interaction-types.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionPointerCoordinatesMethods = {
  info(cell: Cell, sheetArea = 3) {
    const sheet = this.view.sheet!;
    return {
      sheet,
      sheetName: sheet.name(),
      row: cell.row,
      col: cell.col,
      sheetArea,
    };
  },
  /* TASK 161 (probe `.probe/t161/cursor.mjs`/`fill2.mjs`, Windows page at DPR 1.25/1.5 where pointer positions are fractional CSS px): the
   * trial hit-tests on the integer pixel the pointer is in — its column-resize zone ends before x = colEnd+5 (so 278.875 still
   * shows `col-resize` for a column ending at 274) and the `move` band reaches 3.99 px past the border. Floor the pointer. */
  point(event: MouseEvent): { x: number; y: number } {
    const rect = this.view.overlay.getBoundingClientRect();
    return {
      x: Math.floor(event.clientX - rect.left),
      y: Math.floor(event.clientY - rect.top),
    };
  },
  rootPoint(event: MouseEvent): { x: number; y: number } {
    const rect = this.view.root.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  },
  hit(event: MouseEvent) {
    const { x, y } = this.point(event);
    return this.view.hitTest(x, y);
  },
} satisfies ThisType<InteractionState>;
