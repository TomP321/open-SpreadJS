import type { Designer } from '../designer.ts';
import type { MessageBoxIcon, MessageBoxButtons } from '../types.ts';
import type {
  MessageBoxCallback,
  DesignerEventHandler,
} from '../designer-api.ts';

export function designerShowMessageBox(
  designer: Designer,
  text: string,
  title: string,
  icon: MessageBoxIcon,
  successCallback?: DesignerEventHandler,
  errCallback?: DesignerEventHandler,
  buttons?: MessageBoxButtons,
): void {
  designer.messageBox = {
    text,
    title,
    icon,
    buttons: buttons ?? 0,
    // The broad public callback overload does not specify arguments; the box
    // invokes the success callback with its numeric result. Preserve identity.
    success: successCallback as MessageBoxCallback | undefined,
    error: errCallback,
    nonce: Date.now(),
  };
  designer.invalidateNow();
}

export function designerCloseMessageBox(
  designer: Designer,
  result: number,
): void {
  const box = designer.messageBox;
  if (!box) return;
  designer.messageBox = null;
  designer.invalidateNow();
  // TASK 160 (both-sides DV probe): the Cancel BUTTON (result 4) is a cancel, not a success —
  // it must reach the error callback like the × and Escape (0), or a Cancelled data-validation
  // alert would run the Retry path (the editor reopens instead of the preview rolling back).
  // Every former success(4) consumer already treated 4 as a no-op/abort.
  if (result === 0 || result === 4 /* MessageBoxResult.cancel */) box.error?.();
  else box.success?.(result);
}
