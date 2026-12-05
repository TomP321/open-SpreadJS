import type { InteractionState } from './interaction-state.ts';
export const interactionFocusKeyboardMethods = {
  /** Focus the sheet for keyboard/clipboard input: the contenteditable sink, kept empty (TASK 106). */
  focusKeyboard(): void {
    this.keyboardSink.focus({ preventScroll: true });
    this.keyboardSink.textContent = '';
  },
  clearCopy(): void {
    this.view.copiedRange = undefined;
    this.clipboard = undefined;
    if (this.ants) clearInterval(this.ants);
    this.ants = undefined;
    this.view.drawSelection();
  },
} satisfies ThisType<InteractionState>;
export interface InteractionFocusKeyboardApi {
  /** Focus the sheet for keyboard/clipboard input: the contenteditable sink, kept empty (TASK 106). */
  focusKeyboard(): void;
}
