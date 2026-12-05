import type { Designer } from '../designer.ts';
import { messageText } from '../resolve.ts';
import { designerPrivateState } from './private-state.ts';

export function designerCloseDialog(
  designer: Designer,
  templateName: string,
  submitValue: boolean,
): void {
  const state = designerPrivateState(designer);
  state._dialogBelow = state._dialogBelow ?? []; // prototype-`call` harnesses may not have run the field initializer
  if (!designer.dialog || designer.dialog.name !== templateName) {
    /* TASK 148 (trial battery): a dialog parked BELOW the top closes by its own name too — the
     * bottom dialog's own close button must remove it without touching the top one. */
    const parkedIndex = state._dialogBelow.findIndex(
      (entry) => entry.name === templateName,
    );
    if (parkedIndex >= 0) {
      const entry = state._dialogBelow.splice(parkedIndex, 1)[0]!;
      if (!submitValue) entry.error?.(new Error('Cancelled'));
      designer.invalidateNow();
    }
    return;
  }
  const dialog = designer.dialog;
  /* TASK 146 (protectSheet/ok + confirm probes, official): `_keepOpenOnOk` dialogs (Protect
   * Sheet) stay open while their OK runs; if the OK opens a companion (Confirm Password), the
   * parent parks in `_dialogBelow` and is RESTORED with its typed values when the companion
   * closes (mismatch or Cancel); the companion's success removes the parked parent explicitly
   * (match) via `closeStackedDialog`. */
  const keepOpen = dialog.data._keepOpenOnOk === true;
  const restoreBelow = (): void => {
    if (!designer.dialog && state._dialogBelow.length) {
      designer.dialog = state._dialogBelow.pop()!;
      designer.invalidateNow();
    }
  };
  if (submitValue) {
    let valid = true;
    try {
      valid = dialog.valid ? dialog.valid(dialog.data) !== false : true;
    } catch (error) {
      valid = false;
      dialog.error?.(error);
    }
    if (!valid) {
      designer.invalidate();
      return;
    }
    if (keepOpen) {
      try {
        dialog.success?.(dialog.data);
      } catch (error) {
        if (dialog.error) dialog.error(error);
        else
          designer.showMessageBox(
            // Callbacks may throw non-Error values that carry a message; preserve that lookup.
            String(
              (error as { message?: unknown } | null | undefined)?.message ??
                error,
            ),
            messageText(designer, 'error', 'Error'),
            3,
          );
      }
      if (designer.dialog === dialog) {
        designer.dialog = null;
        state._dialogBelow = [];
      } else if (designer.dialog && !state._dialogBelow.includes(dialog))
        state._dialogBelow.push(dialog); // the OK opened a companion: park the parent under it (TASK 148: showDialog already parked it when the companion was modal-stacked)
      designer.invalidateNow();
      restoreBelow();
      return;
    }
    designer.dialog = null;
    designer.invalidateNow();
    try {
      dialog.success?.(dialog.data);
    } catch (error) {
      if (dialog.error) dialog.error(error);
      else
        designer.showMessageBox(
          // Callbacks may throw non-Error values that carry a message; preserve that lookup.
          String(
            (error as { message?: unknown } | null | undefined)?.message ??
              error,
          ),
          messageText(designer, 'error', 'Error'),
          3,
        );
    }
    restoreBelow();
  } else {
    designer.dialog = null;
    designer.invalidateNow();
    dialog.error?.(new Error('Cancelled'));
    restoreBelow();
  }
}
