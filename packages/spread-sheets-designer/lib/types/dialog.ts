/**
 * Metadati comuni di un nodo dichiarativo del dialogo; ogni renderer interpreta i propri campi aggiuntivi.
 * @example
 * const option: IComponentBaseOption = { className: "edit-name" };
 */
export interface IComponentBaseOption {
  id?: string;
  className?: string;
  visibleWhen?: string;
  enableWhen?: string;
  margin?: string;
  [key: string]: unknown;
}

/**
 * Metadati con percorso opzionale di binding ai dati e indicazione di mutua esclusione.
 * @remarks Il renderer generico non implementa la mutua esclusione tramite mutexWith;
 * i radio button condividono un bindingPath e distinguono le opzioni per valore.
 * @example
 * const option: IBindingComponentBaseOption = { bindingPath: "name" };
 */
export interface IBindingComponentBaseOption extends IComponentBaseOption {
  bindingPath?: string;
  mutexWith?: string;
}

/**
 * Metadati delle azioni nel footer: conferma/annullamento, callback personalizzata e stato legato alla scheda attiva.
 * Per un pulsante Ok o Cancel, il dialogo esegue la rispettiva operazione di chiusura.
 * @example
 * const button: IComponentDialogButtonOption = { text: "Applica", buttonType: "Ok" };
 */
export interface IComponentDialogButtonOption {
  text: string;
  buttonType?: "Ok" | "Cancel";
  click?: (context?: unknown) => unknown;
  closeAfterClick?: boolean;
  className?: string;
  disabled?: boolean;
  /** Tab key (`TabControl`) this button belongs to; the footer hides it while another tab is active. */
  visibleWhen?: string;
  /** Tab key(s) while this button gets the primary (green) styling. */
  primaryWhenTab?: string | string[];
  /** TASK 152 (wizard footers): enablement/paint driven by the live dialog data — the trial's
   * Convert Text to Columns footer keeps all four buttons mounted on every step and only
   * disables "< Back" (step 1) / "Next >" (step 3) and moves the green paint to "Finish". */
  disabledWhen?: (data: Record<string, unknown>) => boolean;
  /** TASK 152 (battery T2C `< Back`): the trial's wizard greys the step-gated button with its
   * DISABLED PAINT (bg #f0f0f0, ink #bdbdbd, cursor not-allowed) yet keeps the <button> ENABLED —
   * still a Tab stop, still hoverable (el.disabled/aria-disabled both absent). */
  styledDisabledWhen?: (data: Record<string, unknown>) => boolean;
  /** Tab-independent variant of `primaryWhenTab`. */
  primaryWhen?: (data: Record<string, unknown>) => boolean;
  bindingPath?: string;
}

/**
 * Definizione di un dialogo da registrare con registerTemplate, con albero dei controlli e azioni opzionali nel footer.
 * Il dialogo è modale salvo modal impostato a false. Se ometti buttons vengono aggiunti OK e Annulla.
 * @example
 * const template: IDialogTemplate = { templateName: "editName", content: [{ type: "TextEditor", bindingPath: "name" }] };
 */
export interface IDialogTemplate {
  templateName: string;
  title?: string;
  modal?: boolean;
  content: IComponentRenderType[];
  buttons?: IComponentDialogButtonOption[];
  /** The body renders its own footer (wizards with dynamic buttons). */
  hideFooter?: boolean;
  /** TASK 146 (paste/openPasteSpecialDialog): the trial's Paste Special is a sheet-level dialog
   *  (`gc-sjs-*` chrome): text spans instead of buttons for close/OK/Cancel/Paste Link. */
  chrome?: 'designer' | 'sheet';
  resizable?: boolean;
}

/**
 * Nodo nell’albero del contenuto del dialogo. type seleziona il renderer, bindingPath identifica un valore
 * nei dati in modifica (usa il punto per i campi annidati). I campi aggiuntivi dipendono dal renderer.
 * @example
 * const editor: IComponentRenderType = { type: "TextEditor", bindingPath: "name", placeholder: "Nome" };
 */
export interface IComponentRenderType extends IComponentBaseOption {
  type: string;
  bindingPath?: string;
  placeholder?: string;
  /** TASK 146: explicit accessible name (the trial labels its combos with the row label). */
  ariaLabel?: string;
  command?: string;
  items?: unknown[];
  text?: string;
  children?: IComponentRenderType[];
  style?: string;
  tip?: string;
  width?: string | number;
  height?: string | number;
  iconClass?: string;
  [key: string]: unknown;
}

/**
 * Descrive un riferimento a un template per nome, con dati e anteprima opzionali.
 * @remarks È un tipo di metadati: non registra né renderizza il template.
 * @example
 * const config: ITemplateConfig = { name: "editName", data: { name: "Ada" } };
 */
export interface ITemplateConfig {
  name: string;
  data?: string | object;
  thumbnail?: string;
}
