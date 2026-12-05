import type { Comment } from './comments.ts';
import type { CommentUiState } from './comment-ui-state.ts';
import {
  HOST_CLASS,
  HOST_CONTAINER_CLASS,
  el,
  ABSOLUTE,
} from './comment-ui-dom.ts';

export const commentBoxMethods = {
  // ---------------------------------------------------------------- internals

  showCommentBox(row: number, col: number): void {
    const sheet = this.sheet;
    const comment = sheet?.comments.get(row, col);
    if (!comment || !sheet) return;
    this.closeBox();
    const host = this.buildCommentHost(comment);
    const { left, top } = this.commentAnchor(
      row,
      col,
      host.offsetWidth || 146,
      host.offsetHeight || 86,
    );
    host.style.left = `${left}px`;
    host.style.top = `${top}px`;
    this.ensureLayer().append(host);
    this.box = { row, col, host, kind: 'comment' };
    this.paintConnectors();
  },

  openEditor(row: number, col: number, state: number): void {
    const sheet = this.sheet;
    const comment = sheet?.comments.get(row, col);
    if (!comment || !sheet) return;
    this.closeBox();
    this.closeCard();
    const host = this.buildCommentHost(
      comment,
      state === 1 ? '' : comment.text(),
      (textarea) => {
        setTimeout(() => textarea.focus(), 0);
      },
    );
    const { left, top } = this.commentAnchor(
      row,
      col,
      host.offsetWidth || 146,
      host.offsetHeight || 86,
    );
    host.style.left = `${left}px`;
    host.style.top = `${top}px`;
    this.ensureLayer().append(host);
    const textarea =
      host.querySelector<HTMLTextAreaElement>('textarea.gc-comment-editor') ??
      undefined;
    this.box = { row, col, host, textarea, kind: 'comment' };
    this.paintConnectors();
  },

  buildCommentHost(
    comment: Comment,
    edit?: string,
    onEditor?: (t: HTMLTextAreaElement) => void,
  ): HTMLElement {
    const width = comment._explicit('width') ? Number(comment.width()) : 144;
    const height = comment._explicit('height') ? Number(comment.height()) : 84;
    const container = el('div', HOST_CONTAINER_CLASS, {
      ...ABSOLUTE,
      border: '1px solid #000000',
      background: 'transparent',
      width: `${width + 2}px`,
      height: `${height + 2}px`,
    });
    const host = el('div', HOST_CLASS, {
      ...ABSOLUTE,
      inset: '1px',
      background: '#FFFFE1',
      fontFamily: 'Arial',
      fontSize: '12px',
      overflow: 'hidden',
      width: `${width}px`,
      height: `${height}px`,
    });
    if (edit === undefined) {
      host.textContent = comment.text();
      host.style.whiteSpace = 'pre-wrap';
      host.style.padding = '1px 2px';
    } else {
      const textarea = document.createElement('textarea');
      textarea.className = 'gc-comment-editor';
      Object.assign(textarea.style, {
        width: '100%',
        height: '100%',
        border: 'none',
        outline: 'none',
        resize: 'none',
        background: '#FFFFE1',
        fontFamily: 'Arial',
        fontSize: '12px',
        padding: '1px 2px',
        margin: '0',
        position: 'absolute',
        inset: '0',
        boxSizing: 'border-box',
        color: 'black',
      });
      textarea.value = edit;
      textarea.addEventListener('keydown', (event) => {
        event.stopPropagation();
        if (event.key === 'Escape') {
          event.preventDefault();
          this.commit();
        }
      });
      textarea.addEventListener('pointerdown', (event) =>
        event.stopPropagation(),
      );
      onEditor?.(textarea);
      host.append(textarea);
    }
    container.append(host);
    container.addEventListener('pointerenter', () => {
      this.pointerInUi = true;
    });
    container.addEventListener('pointerleave', () => {
      this.pointerInUi = false;
    });
    return container;
  },
} satisfies ThisType<CommentUiState>;
