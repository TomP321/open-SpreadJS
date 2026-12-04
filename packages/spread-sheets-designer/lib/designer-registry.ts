/* Module-level registries of the designer: the active Designer instance, the
 * global dialog-template map and the global event subscription map, plus the
 * standalone `registerTemplate` / `getTemplate` / `showDialog` / `closeDialog`
 * / `showMessageBox` entry points of the official API that route through the
 * active designer. `designer.ts` re-exports these so every public import path
 * keeps working. */
import type { MessageBoxIcon, IDialogTemplate, MessageBoxButtons } from './types.ts';
import { deepClone } from './config-merge.ts';
import type {
  DesignerApi, DialogData, DialogErrorCallback, DialogSuccessCallback, DialogValidCallback,
  DesignerEventHandler, MessageBoxCallback,
} from './designer-api.ts';

let activeDesigner: DesignerApi | undefined;
const globalTemplates = new Map<string, IDialogTemplate>();
/** Global event table shared by every Designer instance (official semantics). */
export const globalEvents = new Map<string, Set<DesignerEventHandler>>();

export function setActiveDesigner(designer: DesignerApi | undefined): void { activeDesigner = designer; }
export function getActive(): DesignerApi | undefined { return activeDesigner; }
/** Clears the registry only when `designer` is still the active one (destroy()). */
export function clearActiveDesigner(designer: DesignerApi): void { if (activeDesigner === designer) activeDesigner = undefined; }

/**
 * Register a dialog definition globally under a name, replacing any previous entry.
 * @param templateName Registry key used when opening the dialog.
 * @param template Template stored by reference; an empty templateName is filled with the key.
 * @throws If the registry key or template is missing.
 */
export function registerTemplate(templateName: string, template: IDialogTemplate): void {
  if (!templateName || !template) throw new Error('A template name and template are required');
  globalTemplates.set(templateName, template);
  if (!template.templateName) template.templateName = templateName;
}
/**
 * Retrieve an editable copy of a registered dialog template.
 * @param templateName Registry key.
 * @returns A clone of the template's arrays and plain objects, or null if absent.
 */
export function getTemplate(templateName: string): IDialogTemplate | null {
  const found = globalTemplates.get(templateName);
  return found ? deepClone(found) : null;
}
export function getTemplateRaw(templateName: string): IDialogTemplate | undefined {
  return globalTemplates.get(templateName);
}
/**
 * Open a registered template on the last-created active Designer with a cloned draft.
 * @param templateName Registry key.
 * @param bindingData Initial editor values.
 * @param successCallback Receives the current draft when the dialog is submitted.
 * @param errCallback Receives errors such as a missing Designer/template or cancellation.
 * @param validCallback Returning false on submission keeps the dialog open.
 * @param popupElement Optional element associated with the dialog.
 */
export function showDialog(
  templateName: string, bindingData: DialogData, successCallback: DialogSuccessCallback,
  errCallback?: DialogErrorCallback, validCallback?: DialogValidCallback, popupElement?: HTMLElement,
): void;
/**
 * Open a registered template on the last-created active Designer with a cloned draft.
 * @param templateName Registry key.
 * @param bindingData Initial editor values.
 * @param successCallback Receives the current draft when the dialog is submitted.
 * @param errCallback Receives errors such as a missing Designer/template or cancellation.
 * @param validCallback Returning false on submission keeps the dialog open.
 * @param popupElement Optional element associated with the dialog.
 */
export function showDialog(
  templateName: string, bindingData: DialogData, successCallback: DesignerEventHandler,
  errCallback?: DesignerEventHandler, validCallback?: DesignerEventHandler, popupElement?: HTMLElement,
): void;
export function showDialog(
  templateName: string, bindingData: DialogData, successCallback: DesignerEventHandler,
  errCallback?: DesignerEventHandler, validCallback?: DesignerEventHandler, popupElement?: HTMLElement,
): void {
  const designer = activeDesigner;
  if (!designer) {
    // The broad public callback accepts never[]; in this overload it is the dialog error callback.
    (errCallback as DialogErrorCallback | undefined)?.(new Error('No active designer'));
    return;
  }
  // The public overload also accepts broad never[] handlers, used with the typed dialog bindings.
  designer.showDialog(templateName, bindingData, successCallback as DialogSuccessCallback, errCallback as DialogErrorCallback | undefined, validCallback as DialogValidCallback | undefined, popupElement);
}
/**
 * Close the named dialog on the active Designer, if present.
 * @param templateName Name of the open dialog.
 * @param submitValue True submits the current dialog through validation; false cancels it.
 * @remarks A parked dialog can also be removed by name, without submitting its draft.
 */
export function closeDialog(templateName: string, submitValue: boolean): void {
  activeDesigner?.closeDialog(templateName, submitValue);
}
/**
 * Display a message box on the active Designer; does nothing if none exists.
 * @param text Message body.
 * @param title Dialog heading.
 * @param icon Severity icon.
 * @param successCallback Receives the numeric result for OK, Yes or No.
 * @param errCallback Called on Cancel or dismissal instead of successCallback.
 * @param buttons Button arrangement; defaults to OK.
 */
export function showMessageBox(
  text: string, title: string, icon: MessageBoxIcon, successCallback?: MessageBoxCallback,
  errCallback?: () => void, buttons?: MessageBoxButtons,
): void;
/**
 * Display a message box on the active Designer; does nothing if none exists.
 * @param text Message body.
 * @param title Dialog heading.
 * @param icon Severity icon.
 * @param successCallback Receives the numeric result for OK, Yes or No.
 * @param errCallback Called on Cancel or dismissal instead of successCallback.
 * @param buttons Button arrangement; defaults to OK.
 */
export function showMessageBox(
  text: string, title: string, icon: MessageBoxIcon, successCallback?: DesignerEventHandler,
  errCallback?: DesignerEventHandler, buttons?: MessageBoxButtons,
): void;
export function showMessageBox(
  text: string, title: string, icon: MessageBoxIcon, successCallback?: DesignerEventHandler,
  errCallback?: DesignerEventHandler, buttons?: MessageBoxButtons,
): void {
  activeDesigner?.showMessageBox(text, title, icon, successCallback, errCallback, buttons);
}

/** Fires a designer event on every global handler registered for `type`. */
export function emitDesignerEvent(type: string, ...args: unknown[]): void {
  for (const handler of globalEvents.get(type) ?? []) {
    // Registered public handlers have never[] parameters; the event registry supplies the actual arguments.
    try { (handler as (...eventArgs: unknown[]) => unknown)(...args); } catch (error) { console.error(error); }
  }
}
