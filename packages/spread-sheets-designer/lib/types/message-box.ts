/** Selects which response buttons appear in a message box. */
export enum MessageBoxButtons {
  ok = 0,
  okCancel = 1,
  yesNoCancel = 2,
  yesNo = 3,
}

/** Severity of the message, used to choose the alert presentation. */
export enum MessageBoxIcon {
  info = 1,
  warning = 2,
  error = 3,
}

/** Numeric message-box responses. none (dismissal) and cancel use the error callback; other answers use the success callback. */
export enum MessageBoxResult {
  none = 0,
  ok = 1,
  yes = 2,
  no = 3,
  cancel = 4,
}
