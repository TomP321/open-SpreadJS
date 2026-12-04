/**
 * Common metadata for a declarative dialog node; individual renderers interpret their own extra fields.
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
 * Metadata extended with an optional draft binding path and mutual-exclusion hint.
 * @remarks The generic renderer does not implement mutual exclusion through mutexWith;
 * radio groups share a bindingPath and distinguish options by value.
 */
export interface IBindingComponentBaseOption extends IComponentBaseOption {
  bindingPath?: string;
  mutexWith?: string;
}

/**
 * Footer action metadata, including submission/cancellation, a custom click handler and tab-dependent state.
 * For an Ok or Cancel button, the host routes the action to the corresponding close operation.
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
 * Named dialog definition registered through registerTemplate, with a tree of controls and optional footer actions.
 * Dialogs are modal unless modal is explicitly false. Without buttons the host supplies OK and Cancel.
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
 * A node in the dialog content tree. The type selects a renderer, while bindingPath addresses a value
 * in the live draft (dot-separated for nested fields). Extra fields depend on the selected renderer.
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
 * Data shape for a named template reference with optional payload and thumbnail.
 * @remarks This is a metadata type; it does not itself register or render a template.
 */
export interface ITemplateConfig {
  name: string;
  data?: string | object;
  thumbnail?: string;
}
