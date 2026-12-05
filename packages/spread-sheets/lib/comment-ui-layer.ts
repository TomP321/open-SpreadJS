import type { Worksheet } from './worksheet.ts';
import type { CommentUiState } from './comment-ui-state.ts';
import { PANEL_CLASS, el, ABSOLUTE } from './comment-ui-dom.ts';

export const commentLayerMethods = {
  get sheet(): Worksheet | undefined {
    return this.view.sheet;
  },

  ensureLayer(): HTMLElement {
    if (!this.layer) {
      this.layer = el('div', PANEL_CLASS, {
        ...ABSOLUTE,
        left: '0',
        top: '0',
        width: '0',
        height: '0',
        zIndex: '6',
      });
      this.view.root.append(this.layer);
      // TASK 136 (battery keys ui-comment-date-copy, ui-comment-hl, ui-cobj-hl, ui-comment-date):
      // the trial's active comment intercepts clicks on its box; during a pending copy such a
      // click resets the internal clipboard. Route clicks that land on the box DOM to the hook.
      this.layer.addEventListener('pointerdown', (event) => {
        if (!this.box || this.box.kind !== 'comment') return;
        // This DOM listener receives a node in the overlay, not a generic EventTarget.
        if (!this.layer || !this.layer.contains(event.target as Node)) return;
        this.pointerHook?.(this.box.row, this.box.col);
      });
    }
    return this.layer;
  },

  /** TASK 136: set by the interaction so a click on the comment box can reset the copy. */
  setPointerHook(fn: (row: number, col: number) => void): void {
    this.pointerHook = fn;
  },
} satisfies ThisType<CommentUiState>;
