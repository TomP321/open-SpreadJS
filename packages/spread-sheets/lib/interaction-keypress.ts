import type { InteractionState } from './interaction-state.ts';
export const interactionKeypressMethods = {
  /** TASK 114: keystrokes that land in an overlay text field inside the grid root (filter-menu
   *  search, validation-list search, ...) belong to that field, not to the sheet. */
  isForeignEditable(target: EventTarget | null): boolean {
    // Editable keyboard targets come from the DOM; EventTarget lacks the element properties used below.
    const element = target as HTMLElement | null;
    if (
      !element ||
      element === this.keyboardSink ||
      this.keyboardSink.contains(element)
    )
      return false;
    return (
      element.tagName === 'INPUT' ||
      element.tagName === 'TEXTAREA' ||
      element.isContentEditable === true
    );
  },
  /** TASK 114: keypress is the "character typed" signal for an idle cell (see `keydown`). */
  keypress(event: KeyboardEvent): void {
    if (this.editing) return;
    if (this.commentUi.consumes(event.target)) return;
    const typed = this.pendingType;
    this.pendingType = undefined;
    if (
      typed === undefined ||
      event.defaultPrevented ||
      this.idleComposition ||
      this.isForeignEditable(event.target)
    )
      return;
    event.preventDefault();
    this.startEdit(false, typed);
  },
} satisfies ThisType<InteractionState>;
