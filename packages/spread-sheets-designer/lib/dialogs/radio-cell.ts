import React from 'react';

/** TASK 121: `role=radio` cells of the trial's icon grids: one Tab stop for the group (the
 * selected cell, or the first when none is), arrow keys move the selection. */
export function radioCell(
  checked: boolean,
  groupHasSelection: boolean,
  index: number,
  select: () => void,
): React.DOMAttributes<HTMLElement> & { tabIndex: number } {
  return {
    tabIndex: checked || (!groupHasSelection && index === 0) ? 0 : -1,
    onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
      if (event.key === ' ') {
        event.preventDefault();
        event.stopPropagation();
        select();
        return;
      }
      if (
        event.key !== 'ArrowDown' &&
        event.key !== 'ArrowUp' &&
        event.key !== 'ArrowLeft' &&
        event.key !== 'ArrowRight'
      )
        return;
      event.preventDefault();
      event.stopPropagation();
      const el = event.currentTarget;
      const group = el.closest('[role=radiogroup]');
      if (!group) return;
      const cells = Array.from(
        group.querySelectorAll<HTMLElement>('[role=radio]'),
      );
      const at = cells.indexOf(el);
      const forward = event.key === 'ArrowDown' || event.key === 'ArrowRight';
      const next =
        cells[(at + (forward ? 1 : cells.length - 1)) % cells.length];
      if (!next) return;
      next.focus();
      next.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    },
  };
}
