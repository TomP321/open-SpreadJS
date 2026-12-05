import type { DesignerApi as Designer } from '../designer-api.ts';
import { internals } from '../core-internals.ts';

/**
 * TASK 157 item 4 (`.probe/t157/k26-autosum-block.mjs`, live trial): after a RIBBON command the
 * trial's `document.activeElement` is still the core grid's keyboard sink — the ribbon click never
 * parks the focus on the button — so the keys typed next (Enter after AutoSum) act on the grid:
 * the trial's AutoSum over a filled block leaves the selection and the active cell (B2) and its
 * Enter moves the active cell down (B3, then B4). Ours used to keep the focus on the ribbon leaf,
 * which swallowed the following keystroke. Restored after every command that opens no dialog /
 * menu / backstage; overlays keep their own focus.
 */
export function refocusGridAfterCommand(d: Designer): void {
  // Supervisor (merge of TASK 157): defensive — light designer stubs (tests, embedders) may lack the
  // overlay fields; a focus helper must never turn a successful command into a failure.
  try {
    if (
      d.stackedDialogs?.length ||
      d.messageBox ||
      d.openMenu ||
      d.fileMenuOpen ||
      d.contextMenu ||
      d.commandPaletteOpen
    )
      return;
    const sheet = d.getWorkbook?.()?.getActiveSheet();
    if (!sheet) return;
    internals(sheet)._view()?.interaction?.focusKeyboard?.();
  } catch {
    /* ignore */
  }
}
