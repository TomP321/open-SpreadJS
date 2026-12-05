import type { InteractionState } from './interaction-state.ts';
export function bindDismissal(
  this: InteractionState,
  signal: AbortSignal,
): void {
  document.addEventListener(
    'keydown',
    (event) => {
      if (this.menu && event.key === 'Escape') {
        event.preventDefault();
        this.closeMenu();
        this.focusKeyboard();
      }
    },
    { signal },
  );
  document.addEventListener(
    'pointerdown',
    (event) => {
      // Pointer events bubbling to document originate at DOM nodes; EventTarget omits Node.
      if (this.menu && !this.menu.contains(event.target as Node))
        this.closeMenu();
      if (
        this.validationList &&
        !this.validationList.contains(event.target as Node)
      )
        this.closeValidationDropdown();
    },
    { signal },
  );
}
