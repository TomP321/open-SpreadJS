import type { DesignerApi as Designer } from '../designer-api.ts';
import { commandModifier } from './platform.ts';

/**
 * TASK 121 (measured on the trial with `?platform=win`): F10 is the ribbon access key — the
 * trial moves focus from the grid to the Designer container (`.gc-designer-container`); our
 * core keeps the canvas keyboard caret, so focusing a leaf (the tab strip) would be snatched
 * back — the container keeps it, exactly like the trial. Lives in its own function because the
 * core grid swallows F10 (stopPropagation) before a bubble-phase document listener would see
 * it; the DesignerShell registers it in the CAPTURE phase.
 */
export function designerRibbonAccessKey(
  designer: Designer,
  event: KeyboardEvent,
): boolean {
  void designer;
  // Keyboard events originate in the DOM; EventTarget does not declare element methods.
  const target = event.target as HTMLElement | null;
  if (
    target?.closest?.(
      '.gc-designer-dialog, .gc-designer-modal, .gc-designer-modeless, .gc-designer-sheet-dialog, .gc-designer-message-box, .gc-command-palette',
    )
  )
    return false;
  if (
    designer.saveFileDialog &&
    target?.closest?.('[role="dialog"], [role="listbox"]')
  )
    return false;
  // Headless Chromium reserves F10: some embedders deliver it only as a legacy `keypress`
  // (with `key` empty), so accept the F10 keyCode from any keyboard event we are given.
  const isF10 =
    event.key === 'F10' || (event.key === '' && event.keyCode === 121);
  if (!isF10 || commandModifier(event) || event.shiftKey || event.altKey)
    return false;
  if (
    target &&
    (target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.isContentEditable)
  )
    return false;
  const container =
    document.querySelector<HTMLElement>('.gc-designer-container') ??
    document.querySelector<HTMLElement>('.gc-designer-ribbon');
  if (!container) return false;
  if (container.tabIndex < 0) container.tabIndex = -1;
  event.preventDefault();
  // Stop the keystroke from also reaching the core grid (it treats F10 as grid interaction
  // and would snatch the keyboard caret back to the canvas).
  event.stopPropagation();
  container.focus();
  return true;
}
