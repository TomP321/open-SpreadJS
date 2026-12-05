import type {
  IDialogTemplate,
  MessageBoxIcon,
  MessageBoxButtons,
} from '../types.ts';

/**
 * Dialog binding data: the record the template renderer and the dialog
 * callbacks share (mutated in place by the renderer, read by the callback).
 */
export type DialogData = Record<string, unknown>;

/**
 * The official d.ts declares the dialog/message-box callbacks as `Function`.
 * Each public entry point carries two overloads: the typed
 * first overload serves inline callbacks (parameters inferred as `DialogData`),
 * the loose second one keeps external callbacks that were written with their
 * own narrower parameter types compiling, exactly as `Function` did.
 */
export type DesignerEventHandler = (...args: never[]) => unknown;
export type DialogSuccessCallback = (data: DialogData) => void;
export type DialogValidCallback = (data: DialogData) => boolean | void;
export type DialogErrorCallback = (error: unknown) => void;
export type MessageBoxCallback = (result: number) => void;

export interface DialogState {
  name: string;
  template: IDialogTemplate;
  data: DialogData;
  success?: DialogSuccessCallback;
  error?: DialogErrorCallback;
  valid?: DialogValidCallback;
  popupElement?: HTMLElement;
  nonce: number;
  initialTab?: string;
}

export interface MessageBoxState {
  text: string;
  title: string;
  icon: MessageBoxIcon;
  buttons: MessageBoxButtons;
  success?: MessageBoxCallback;
  error?: () => void;
  nonce: number;
}
