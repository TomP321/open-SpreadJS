import React, { useRef } from 'react';
import type { DialogState } from '../designer-api.ts';

export function useDialogHeaderDrag(
  template: DialogState['template'],
  dialogRef: React.RefObject<HTMLDivElement | null>,
) {
  // TASK 148 (real-mouse probe on the trial): dragging the HEADER moves the dialog — 1:1 with the
  // pointer (rowHeight measured 524,299 -> 584,339 for a +60,+40 drag; the modeless Find too), the
  // header computes `cursor: move`, and the dialog is clamped so it stays fully inside the viewport
  // with a 10px margin (hard drags stopped at x=10/y=10 and right=vw-10/bottom=vh-10). The trial
  // switches the dialog to explicit top/left px on the first move; sheet-chrome dialogs (anchored
  // by their overlay) never drag.
  const headerDrag = useRef<{ dx: number; dy: number } | null>(null);
  const onHeaderPointerDown = (
    event: React.PointerEvent<HTMLDivElement>,
  ): void => {
    if (template.chrome === 'sheet' || event.button !== 0) return;
    const root = dialogRef.current;
    // The pointer target in the dialog header is a DOM element (including button descendants).
    if (
      !root ||
      (event.target as Element).closest(
        'button, [role="button"], input, select, textarea',
      )
    )
      return;
    const rect = root.getBoundingClientRect();
    // The frame's centring rules use `!important` (they beat template overrides), so the dragged
    // position must be written as `!important` inline — an important inline declaration wins.
    root.style.setProperty('position', 'fixed', 'important');
    root.style.setProperty('top', `${rect.top}px`, 'important');
    root.style.setProperty('left', `${rect.left}px`, 'important');
    root.style.setProperty('right', 'auto', 'important');
    root.style.setProperty('bottom', 'auto', 'important');
    root.style.setProperty('margin', '0', 'important');
    headerDrag.current = {
      dx: event.clientX - rect.left,
      dy: event.clientY - rect.top,
    };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* jsdom */
    }
  };
  const onHeaderPointerMove = (
    event: React.PointerEvent<HTMLDivElement>,
  ): void => {
    const at = headerDrag.current;
    const root = dialogRef.current;
    if (!at || !root) return;
    const clamp = (value: number, size: number, extent: number): number =>
      Math.min(Math.max(10, value), Math.max(10, extent - size - 10));
    root.style.setProperty(
      'left',
      `${clamp(event.clientX - at.dx, root.offsetWidth, window.innerWidth)}px`,
      'important',
    );
    root.style.setProperty(
      'top',
      `${clamp(event.clientY - at.dy, root.offsetHeight, window.innerHeight)}px`,
      'important',
    );
  };
  const onHeaderPointerUp = (): void => {
    headerDrag.current = null;
  };
  return { onHeaderPointerDown, onHeaderPointerMove, onHeaderPointerUp };
}
