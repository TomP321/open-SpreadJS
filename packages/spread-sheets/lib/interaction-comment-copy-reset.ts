import { Events } from './events.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionCommentCopyResetMethods = {
  /** TASK 136: shared reset for a click that lands on the active comment (box DOM or canvas point). */
  _commentCopyReset(_row: number, _col: number): void {
    if (!this.clipboard || this.cut) return;
    const s = this.view.sheet;
    if (!s) return;
    const info = {
      sheet: s,
      sheetName: s.name(),
      action: 3,
      cancel: false,
      copyData: { text: '', html: '' },
      ranges: [this.clipboard.range],
    };
    s._emit(Events.ClipboardChanging, info);
    if (!info.cancel) {
      this.clearCopy();
      this.armedComment = undefined;
    }
  },
  /** TASK 136: official comment box hit region — box top-left is cell right edge +17, top -16
   * (Task 98 black-box measurement), container size width+2 / height+2. */
  commentBoxCovers(
    cell: { row: number; col: number },
    x: number,
    y: number,
  ): boolean {
    const s = this.view.sheet;
    if (!s) return false;
    const comment = s.comments.get(cell.row, cell.col);
    if (!comment) return false;
    const rect = this.view.cellRect(cell.row, cell.col);
    if (!rect) return false;
    const left = rect.x + rect.width + 17,
      top = rect.y - 16;
    const w = (comment._explicit('width') ? Number(comment.width()) : 144) + 2,
      h = (comment._explicit('height') ? Number(comment.height()) : 84) + 2;
    // TASK 136 (battery key ui-cobj-hl, probe armsprobe P4): the trial's hit rect is the drawn
    // box exactly — the far border is exclusive (cell (3,3) center y=90 = top+86 does NOT hit).
    return x >= left && x < left + w && y >= top && y < top + h;
  },
} satisfies ThisType<InteractionState>;
