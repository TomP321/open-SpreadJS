import type { Designer } from '../designer.ts';
import type {
  DialogData,
  DialogErrorCallback,
  DialogSuccessCallback,
  DialogValidCallback,
  DesignerEventHandler,
} from '../designer-api.ts';
import { deepClone } from '../config-merge.ts';
import { getTemplateRaw } from '../designer-registry.ts';
import { designerPrivateState } from './private-state.ts';

export function designerShowDialog(
  designer: Designer,
  templateName: string,
  bindingData: DialogData,
  successCallback: DesignerEventHandler,
  errCallback?: DesignerEventHandler,
  validCallback?: DesignerEventHandler,
  popupElement?: HTMLElement,
): void {
  const state = designerPrivateState(designer);
  const template = getTemplateRaw(templateName);
  if (!template) {
    // The public overload accepts arbitrary callback signatures via DesignerEventHandler.
    // The missing-template branch always invokes the error callback with an Error.
    (errCallback as DialogErrorCallback | undefined)?.(
      new Error(`Template not found: ${templateName}`),
    );
    return;
  }
  /* TASK 148 (real-event probe on the trial): opening a dialog while one is open STACKS it —
   * Format Cells + Row Height measured 2 `.gc-designer-dialog` nodes AND 2 dim overlays; the
   * same command re-executed while open stacks too (two Format Cells under one Esc, which is
   * why the trial's Escape only closes the top one). The parked dialogs stay mounted with
   * their state; closing the top one brings the one below back (measured: Format Cells
   * returned after closing the Row Height on top of it). The modeless Find/Replace is the
   * exception: the `find` command twice measured ONE dialog — re-showing a modeless template
   * that is already the active dialog refreshes it in place (same nonce → no remount). */
  state._dialogBelow = state._dialogBelow ?? []; // prototype-`call` harnesses may not have run the field initializer
  // The public overload accepts callbacks with arbitrary parameter types. The
  // dialog host supplies DialogData/errors; retain the original callback identities.
  const success = successCallback as DialogSuccessCallback;
  const error = errCallback as DialogErrorCallback | undefined;
  const valid = validCallback as DialogValidCallback | undefined;
  const stacked =
    template.modal === false &&
    designer.dialog &&
    designer.dialog.name === templateName;
  if (stacked) {
    // Raise in place: keep the nonce so the mounted DialogHost keeps its DOM and focus.
    designer.dialog = {
      ...designer.dialog!,
      data: deepClone(bindingData ?? {}),
      success,
      error,
      valid,
      popupElement,
    };
  } else {
    if (designer.dialog && !state._dialogBelow.includes(designer.dialog))
      state._dialogBelow.push(designer.dialog); // the open dialog parks below
    designer.dialog = {
      name: templateName,
      template,
      data: deepClone(bindingData ?? {}),
      success,
      error,
      valid,
      popupElement,
      nonce: Date.now(),
    };
  }
  designer.invalidateNow();
}

export function designerCloseStackedDialog(
  designer: Designer,
  templateName: string,
): void {
  const state = designerPrivateState(designer);
  state._dialogBelow = state._dialogBelow ?? []; // prototype-`call` harnesses may not have run the field initializer
  const parkedIndex = state._dialogBelow.findIndex(
    (entry) => entry.name === templateName,
  );
  if (parkedIndex >= 0) state._dialogBelow.splice(parkedIndex, 1);
  if (state.subscribers instanceof Set) designer.invalidateNow(); // prototype-`call` harnesses have no render subscribers
}
