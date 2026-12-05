import type { CommentUiState } from './comment-ui-state.ts';

export const commentPointerMethods = {
  /** True while the given pointer event targets our overlay (grid must ignore it). */
  consumes(target: EventTarget | null): boolean {
    // Callers pass the grid pointer event target, whose DOM node type is erased.
    const node = target as Node | null;
    return !!(node && this.layer && this.layer.contains(node));
  },

  isOpen(): boolean {
    return !!(this.box || this.card);
  },

  /** Handle hover over a viewport cell from the grid pointer handler. */
  hover(row: number, col: number): void {
    const sheet = this.sheet;
    if (!sheet || row < 0 || col < 0) return;
    const thread = sheet.threadedComments.get(row, col);
    if (thread) {
      if (
        !this.card ||
        this.cardCell?.row !== row ||
        this.cardCell?.col !== col
      )
        this.showCard(row, col);
      return;
    }
    if (
      this.card &&
      !this.pointerInUi &&
      !this.pendingNewThread &&
      !this.hasCardFocus()
    )
      this.closeCard();
    const comment = sheet.comments.get(row, col);
    if (!comment) {
      if (this.box?.kind === 'comment' && !this.box.textarea) this.closeBox();
      return;
    }
    const state = comment.commentState();
    if (state === 1 || state === 2) {
      if (this.box?.row !== row || this.box?.col !== col)
        this.openEditor(row, col, state);
      return;
    }
    if (this.box?.kind === 'thread') return;
    if (comment.displayMode() !== 2) return;
    if (this.box?.row !== row || this.box?.col !== col)
      this.showCommentBox(row, col);
  },

  /** Called when the grid pointer left any comment/thread cell. */
  hoverOut(): void {
    if (this.pointerInUi) return;
    if (this.box && this.box.kind === 'comment' && !this.box.textarea)
      this.closeBox();
    if (this.card && !this.pendingNewThread && !this.hasCardFocus())
      this.closeCard();
  },

  /** Show the comment box / thread card for a clicked cell. */
  reveal(row: number, col: number): void {
    const sheet = this.sheet;
    if (!sheet || row < 0 || col < 0) return;
    if (sheet.threadedComments.get(row, col)) {
      if (
        !this.card ||
        this.cardCell?.row !== row ||
        this.cardCell?.col !== col
      )
        this.showCard(row, col);
      return;
    }
    const comment = sheet.comments.get(row, col);
    if (!comment) return;
    if (this.box && this.box.row === row && this.box.col === col) return;
    const state = comment.commentState();
    if (state === 1 || state === 2) this.openEditor(row, col, state);
    else this.showCommentBox(row, col);
  },
} satisfies ThisType<CommentUiState>;
