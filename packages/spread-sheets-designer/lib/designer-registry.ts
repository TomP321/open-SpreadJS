/* Module-level registries of the designer: the active Designer instance, the
 * global dialog-template map and the global event subscription map, plus the
 * standalone `registerTemplate` / `getTemplate` / `showDialog` / `closeDialog`
 * / `showMessageBox` entry points of the official API that route through the
 * active designer. `designer.ts` re-exports these so every public import path
 * keeps working. */
import type {
  MessageBoxIcon,
  IDialogTemplate,
  MessageBoxButtons,
} from './types.ts';
import { deepClone } from './config-merge.ts';
import type {
  DesignerApi,
  DialogData,
  DialogErrorCallback,
  DialogSuccessCallback,
  DialogValidCallback,
  DesignerEventHandler,
  MessageBoxCallback,
} from './designer-api.ts';

let activeDesigner: DesignerApi | undefined;
const globalTemplates = new Map<string, IDialogTemplate>();
/** Global event table shared by every Designer instance (official semantics). */
export const globalEvents = new Map<string, Set<DesignerEventHandler>>();

export function setActiveDesigner(designer: DesignerApi | undefined): void {
  activeDesigner = designer;
}
export function getActive(): DesignerApi | undefined {
  return activeDesigner;
}
/** Clears the registry only when `designer` is still the active one (destroy()). */
export function clearActiveDesigner(designer: DesignerApi): void {
  if (activeDesigner === designer) activeDesigner = undefined;
}

/**
 * Registra globalmente un dialogo per nome, sostituendo un eventuale template precedente.
 * @param {string} templateName - Chiave da usare per aprire il dialogo.
 * @param {IDialogTemplate} template - Template conservato per riferimento; se templateName è vuoto, viene valorizzato con la chiave.
 * @returns {void}
 * @throws se manca la chiave o il template.
 * @example
 * registerTemplate("editName", { templateName: "editName", content: [{ type: "TextEditor", bindingPath: "name" }] });
 */
export function registerTemplate(
  templateName: string,
  template: IDialogTemplate,
): void {
  if (!templateName || !template)
    throw new Error('A template name and template are required');
  globalTemplates.set(templateName, template);
  if (!template.templateName) template.templateName = templateName;
}
/**
 * Recupera una copia modificabile di un template registrato.
 * @param {string} templateName - Chiave del registro.
 * @returns {IDialogTemplate | null} - Copia degli array e degli oggetti semplici del template, o null se assente.
 * @example
 * const template = getTemplate(TemplateNames.FormatDialogTemplate);
 */
export function getTemplate(templateName: string): IDialogTemplate | null {
  const found = globalTemplates.get(templateName);
  return found ? deepClone(found) : null;
}
export function getTemplateRaw(
  templateName: string,
): IDialogTemplate | undefined {
  return globalTemplates.get(templateName);
}
/**
 * Apre un template registrato sull’ultimo Designer attivo, lavorando su una copia dei dati.
 * @param {string} templateName - Chiave del registro.
 * @param {DialogData} bindingData - Valori iniziali del dialogo.
 * @param {DialogSuccessCallback} successCallback - Riceve i dati correnti alla conferma.
 * @param {DialogErrorCallback | undefined} [errCallback] - Riceve errori, ad esempio Designer/template mancante o annullamento.
 * @param {DialogValidCallback | undefined} [validCallback] - Restituisci false alla conferma per mantenere aperto il dialogo.
 * @param {HTMLElement | undefined} [popupElement] - Eventuale elemento associato al dialogo.
 * @returns {void}
 * @example
 * showDialog("editName", { name: "Ada" }, (data) => console.log(data.name));
 */
export function showDialog(
  templateName: string,
  bindingData: DialogData,
  successCallback: DialogSuccessCallback,
  errCallback?: DialogErrorCallback,
  validCallback?: DialogValidCallback,
  popupElement?: HTMLElement,
): void;
/**
 * Apre un template registrato sull’ultimo Designer attivo, lavorando su una copia dei dati.
 * @param {string} templateName - Chiave del registro.
 * @param {DialogData} bindingData - Valori iniziali del dialogo.
 * @param {DesignerEventHandler} successCallback - Riceve i dati correnti alla conferma.
 * @param {DesignerEventHandler | undefined} [errCallback] - Riceve errori, ad esempio Designer/template mancante o annullamento.
 * @param {DesignerEventHandler | undefined} [validCallback] - Restituisci false alla conferma per mantenere aperto il dialogo.
 * @param {HTMLElement | undefined} [popupElement] - Eventuale elemento associato al dialogo.
 * @returns {void}
 * @example
 * showDialog("editName", { name: "Ada" }, (data) => console.log(data.name));
 */
export function showDialog(
  templateName: string,
  bindingData: DialogData,
  successCallback: DesignerEventHandler,
  errCallback?: DesignerEventHandler,
  validCallback?: DesignerEventHandler,
  popupElement?: HTMLElement,
): void;
export function showDialog(
  templateName: string,
  bindingData: DialogData,
  successCallback: DesignerEventHandler,
  errCallback?: DesignerEventHandler,
  validCallback?: DesignerEventHandler,
  popupElement?: HTMLElement,
): void {
  const designer = activeDesigner;
  if (!designer) {
    // The broad public callback accepts never[]; in this overload it is the dialog error callback.
    (errCallback as DialogErrorCallback | undefined)?.(
      new Error('No active designer'),
    );
    return;
  }
  // The public overload also accepts broad never[] handlers, used with the typed dialog bindings.
  designer.showDialog(
    templateName,
    bindingData,
    successCallback as DialogSuccessCallback,
    errCallback as DialogErrorCallback | undefined,
    validCallback as DialogValidCallback | undefined,
    popupElement,
  );
}
/**
 * Chiude il dialogo indicato sul Designer attivo, se presente.
 * @param {string} templateName - Nome del dialogo aperto.
 * @param {boolean} submitValue - true conferma il dialogo passando dalla validazione; false lo annulla.
 * @returns {void}
 * @remarks Puoi rimuovere per nome anche un dialogo rimasto sotto un altro, senza confermarne i dati.
 * @example
 * closeDialog("editName", true);
 */
export function closeDialog(templateName: string, submitValue: boolean): void {
  activeDesigner?.closeDialog(templateName, submitValue);
}
/**
 * Mostra una finestra di messaggio sul Designer attivo; non fa nulla se manca l’istanza.
 * @param {string} text - Testo del messaggio.
 * @param {string} title - Titolo della finestra.
 * @param {MessageBoxIcon} icon - Icona di gravità.
 * @param {MessageBoxCallback | undefined} [successCallback] - Riceve il risultato numerico di OK, Sì o No.
 * @param {(() => void) | undefined} [errCallback] - Richiamata su Annulla o chiusura, al posto di successCallback.
 * @param {MessageBoxButtons | undefined} [buttons] - Combinazione dei pulsanti; di default OK.
 * @returns {void}
 * @example
 * showMessageBox("Salvare?", "Conferma", MessageBoxIcon.info, console.log, undefined, MessageBoxButtons.yesNo);
 */
export function showMessageBox(
  text: string,
  title: string,
  icon: MessageBoxIcon,
  successCallback?: MessageBoxCallback,
  errCallback?: () => void,
  buttons?: MessageBoxButtons,
): void;
/**
 * Mostra una finestra di messaggio sul Designer attivo; non fa nulla se manca l’istanza.
 * @param {string} text - Testo del messaggio.
 * @param {string} title - Titolo della finestra.
 * @param {MessageBoxIcon} icon - Icona di gravità.
 * @param {DesignerEventHandler | undefined} [successCallback] - Riceve il risultato numerico di OK, Sì o No.
 * @param {DesignerEventHandler | undefined} [errCallback] - Richiamata su Annulla o chiusura, al posto di successCallback.
 * @param {MessageBoxButtons | undefined} [buttons] - Combinazione dei pulsanti; di default OK.
 * @returns {void}
 * @example
 * showMessageBox("Salvare?", "Conferma", MessageBoxIcon.info, console.log, undefined, MessageBoxButtons.yesNo);
 */
export function showMessageBox(
  text: string,
  title: string,
  icon: MessageBoxIcon,
  successCallback?: DesignerEventHandler,
  errCallback?: DesignerEventHandler,
  buttons?: MessageBoxButtons,
): void;
export function showMessageBox(
  text: string,
  title: string,
  icon: MessageBoxIcon,
  successCallback?: DesignerEventHandler,
  errCallback?: DesignerEventHandler,
  buttons?: MessageBoxButtons,
): void {
  activeDesigner?.showMessageBox(
    text,
    title,
    icon,
    successCallback,
    errCallback,
    buttons,
  );
}

/** Fires a designer event on every global handler registered for `type`. */
export function emitDesignerEvent(type: string, ...args: unknown[]): void {
  for (const handler of globalEvents.get(type) ?? []) {
    // Registered public handlers have never[] parameters; the event registry supplies the actual arguments.
    try {
      (handler as (...eventArgs: unknown[]) => unknown)(...args);
    } catch (error) {
      console.error(error);
    }
  }
}
