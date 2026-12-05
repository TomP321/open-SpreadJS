import type { InteractionState } from './interaction-state.ts';
export const interactionEditorLineBoxMethods = {
  /** Height of one line box for the editor's current font (line-height:normal, like the trial). */
  editorLineBox(font: string): number {
    let m = this.lineBoxMeter;
    if (!m) {
      m = this.lineBoxMeter = document.createElement('span');
      m.style.cssText =
        'position:absolute;left:-9999px;top:0;visibility:hidden;white-space:pre;line-height:normal;';
      m.textContent = 'X';
      this.view.root.append(m);
    }
    m.style.font = font;
    return m.getBoundingClientRect().height || 17 * this.view.zoom;
  },
} satisfies ThisType<InteractionState>;
