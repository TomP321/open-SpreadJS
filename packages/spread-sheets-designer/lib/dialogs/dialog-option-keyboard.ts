import React from 'react';

export function dialogOptionKeyboard() {
  // TASK 121: dialog-wide arrow/Space keyboard model for those option/radio rows: arrows move
  // the caret (and the selection, as in the trial's single-selection lists), Space activates.
  // Enter deliberately bubbles: DialogHost's document handler submits the dialog's default
  // button, which is what Enter on a list row does on the trial.
  // Selection follows the caret in single-selection lists; in multi-selection ones (Unhide
  // sheets) the arrows must not throw away the selection, so the click carries Ctrl.
  const activateRow = (el: HTMLElement): void => {
    if (el.closest('[aria-multiselectable="true"]'))
      el.dispatchEvent(
        new MouseEvent('click', { bubbles: true, ctrlKey: true }),
      );
    else el.click();
  };
  const onDialogKeyDown = (event: React.KeyboardEvent): void => {
    // The dialog delegates keyboard events from rendered HTML option/radio controls.
    const target = event.target as HTMLElement;
    if (!target.matches('[role=option], [role=radio]')) return;
    if (target.closest('.gc-custom-select, [data-dialog-combo-options]'))
      return;
    const role = target.getAttribute('role');
    const siblings = target.parentElement
      ? Array.from(target.parentElement.children).filter(
          (sibling) => sibling.getAttribute('role') === role,
        )
      : [];
    const at = siblings.indexOf(target);
    if (
      (event.key === 'ArrowDown' ||
        event.key === 'ArrowUp' ||
        event.key === 'ArrowRight' ||
        event.key === 'ArrowLeft') &&
      siblings.length > 1
    ) {
      const forward = event.key === 'ArrowDown' || event.key === 'ArrowRight';
      if (
        role === 'radio' &&
        (event.key === 'ArrowLeft' || event.key === 'ArrowRight')
      )
        return; // grids with own handler
      event.preventDefault();
      event.stopPropagation();
      // Siblings with the same role are the rendered focusable HTML controls.
      const next = siblings[
        Math.max(0, Math.min(siblings.length - 1, at + (forward ? 1 : -1)))
      ] as HTMLElement;
      next.focus();
      activateRow(next);
    } else if (event.key === ' ') {
      event.preventDefault();
      event.stopPropagation();
      activateRow(target);
    }
  };
  return onDialogKeyDown;
}
