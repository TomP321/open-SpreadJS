/**
 * Seleziona i pulsanti di risposta nella finestra di messaggio.
 * @example
 * const buttons = MessageBoxButtons.yesNoCancel;
 */
export enum MessageBoxButtons {
  ok = 0,
  okCancel = 1,
  yesNoCancel = 2,
  yesNo = 3,
}

/**
 * Gravità del messaggio, usata per scegliere la presentazione dell’avviso.
 * @example
 * const icon = MessageBoxIcon.warning;
 */
export enum MessageBoxIcon {
  info = 1,
  warning = 2,
  error = 3,
}

/**
 * Risposte numeriche della finestra: none (chiusura) e cancel richiamano la callback di errore; le altre quella di successo.
 * @example
 * if (result === MessageBoxResult.no) console.log("Risposta negativa");
 */
export enum MessageBoxResult {
  none = 0,
  ok = 1,
  yes = 2,
  no = 3,
  cancel = 4,
}
