import type { CommentUiState } from './comment-ui-state.ts';

export const commentBoxLayoutMethods = {
  commentAnchor(
    row: number,
    col: number,
    boxWidth: number,
    boxHeight: number,
  ): { left: number; top: number } {
    const pos = this.cellPos(row, col);
    if (!pos) return { left: 0, top: 0 };
    // TASK 98 re-measure (t56-comments-box black-box, both always-shown comments): the
    // trial's box top-left sits 17 px right of the host cell's right edge and 16 px above
    // the cell's top edge (line-canvas ink corners: cell (6,23) -> box (23,7) in a 30x31
    // canvas). Our previous constants were +9 / -19, putting the box 3 px too high and 8 px
    // too far left; the connector line follows these anchors automatically.
    let left = pos.x + pos.w + 17;
    let top = pos.y - 16;
    if (left + boxWidth > this.view.viewWidth + this.view.viewportX)
      left = pos.x - boxWidth - 17;
    if (top < this.view.viewportY) top = pos.y;
    if (top + boxHeight > this.view.viewportY + this.view.viewHeight)
      top = this.view.viewportY + this.view.viewHeight - boxHeight - 2;
    return { left, top };
  },

  closeBox(): void {
    if (this.box) {
      this.box.host.remove();
      if (this.box.kind === 'comment' && !this.box.textarea) {
        /* hover box: no state change */
      }
      this.box = undefined;
      this.paintConnectors();
    }
  },

  refreshAlwaysShown(): void {
    const sheet = this.sheet;
    if (!sheet) return;
    // Do not create the overlay layer just for sheets without visible comments (trial parity).
    if (
      !this.layer &&
      !sheet.comments
        .all()
        .some((c) => c.displayMode() === 1 && c.commentState() === 3)
    )
      return;
    const layer = this.ensureLayer();
    for (const node of [
      ...layer.querySelectorAll<HTMLElement>('[data-os-always]'),
    ]) {
      const row = Number(node.dataset.row),
        col = Number(node.dataset.col);
      const comment = sheet.comments.get(row, col);
      const shown =
        !!comment &&
        comment.displayMode() === 1 &&
        comment.commentState() === 3;
      node.style.display = shown ? '' : 'none';
    }
    for (const comment of sheet.comments.all()) {
      if (comment.displayMode() !== 1 || comment.commentState() !== 3) continue;
      const row = comment.rowIndex(),
        col = comment.colIndex();
      if (
        layer.querySelector(
          `[data-os-always][data-row="${row}"][data-col="${col}"]`,
        )
      )
        continue;
      const host = this.buildCommentHost(comment);
      host.dataset.osAlways = '1';
      host.dataset.row = String(row);
      host.dataset.col = String(col);
      const { left, top } = this.commentAnchor(row, col, 146, 86);
      host.style.left = `${left}px`;
      host.style.top = `${top}px`;
      layer.append(host);
    }
    this.paintConnectors();
  },

  positionBox(): void {
    if (!this.box) return;
    const { left, top } = this.commentAnchor(
      this.box.row,
      this.box.col,
      this.box.host.offsetWidth || 146,
      this.box.host.offsetHeight || 86,
    );
    this.box.host.style.left = `${left}px`;
    this.box.host.style.top = `${top}px`;
  },
} satisfies ThisType<CommentUiState>;
