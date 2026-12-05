import type { DesignerApi as Designer } from '../designer-api.ts';
import type { GC } from '@mescius/spread-sheets';
import { activeSheet } from '../commands/base.ts';
import { internals } from '../core-internals.ts';
import { messageText } from '../resolve.ts';
import { MessageBoxIcon, MessageBoxButtons } from '../types.ts';
import type { WorkbookEvents } from './event-types.ts';

/** Core `EditValidationFailed` / contract `ValidationError` args as the alert handlers read them. */
type ValidationEditArgs = {
  sheet?: GC.Spread.Sheets.Worksheet;
  row: number;
  col: number;
  value?: unknown;
  validator?: GC.Spread.Sheets.DataValidation.DefaultDataValidator & {
    showErrorMessage?(): boolean;
  };
};

export function bindValidationEvents(
  d: Designer,
  events: WorkbookEvents,
): void {
  // TASK 108 (official probe): data-validation alert for a blocked UI edit. The core keeps the
  // cell editor open and emits `EditValidationFailed`; the trial shows the validator's custom
  // title/message (fallbacks: 'SpreadJS Designer' + the two default lines), Stop = red icon,
  // Warning = yellow triangle, OK/Cancel buttons — OK re-focuses the edit (text selected),
  // Cancel discards it (old value restored). Information alerts commit first and acknowledge
  // with a single OK (the core fires the contract `ValidationError` after such a commit).
  const validationFail = (_event: unknown, args?: ValidationEditArgs): void => {
    const validator = args?.validator;
    if (!validator) return;
    const style = Number(validator.errorStyle?.() ?? 0);
    const title =
      String(validator.errorTitle?.() ?? '') ||
      messageText(d, 'designerDialogTitle', 'SpreadJS Designer');
    const custom = String(validator.errorMessage?.() ?? '');
    const text =
      custom ||
      `${messageText(d, 'invalidValueEntered', 'The Value you entered is not valid.')}\n\n${messageText(d, 'restrictedValues', 'A user has restricted values that can be entered into this cell.')}`;
    const interaction = internals(args?.sheet ?? activeSheet(d))._view()
      ?.interaction;
    d.showMessageBox(
      text,
      title,
      style === 1 ? MessageBoxIcon.warning : MessageBoxIcon.error,
      () => interaction?.validationRetry?.(),
      () => interaction?.validationCancel?.(),
      MessageBoxButtons.okCancel,
    );
  };
  try {
    d.getWorkbook().bind('EditValidationFailed', validationFail);
    d._workbookHandlers.push(['EditValidationFailed', validationFail]);
  } catch {
    /* ignore */
  }
  const validationInfo = (_event: unknown, args?: ValidationEditArgs): void => {
    const validator = args?.validator;
    if (!validator || Number(validator.errorStyle?.() ?? 0) !== 2) return;
    if (
      typeof validator.showErrorMessage !== 'function' ||
      !validator.showErrorMessage()
    )
      return;
    const value = args?.value;
    if (typeof value === 'string' && value.startsWith('=')) return;
    const title =
      String(validator.errorTitle?.() ?? '') ||
      messageText(d, 'designerDialogTitle', 'SpreadJS Designer');
    const custom = String(validator.errorMessage?.() ?? '');
    const text =
      custom ||
      `${messageText(d, 'invalidValueEntered', 'The Value you entered is not valid.')}\n\n${messageText(d, 'restrictedValues', 'A user has restricted values that can be entered into this cell.')}`;
    d.showMessageBox(
      text,
      title,
      MessageBoxIcon.info,
      undefined,
      undefined,
      MessageBoxButtons.ok,
    );
  };
  try {
    d.getWorkbook().bind(events.ValidationError, validationInfo);
    d._workbookHandlers.push([events.ValidationError, validationInfo]);
  } catch {
    /* ignore */
  }
}
