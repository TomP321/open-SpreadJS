/**
 * Registrazione condivisa dalle tre distribuzioni (ESM, CJS, UMD/script tag).
 * Encoder, valori delle celle, disegno e formule BC_* sono nel core;
 * l’add-on abilita le formule tramite l’hook non enumerabile
 * `_registerBarcodeFunctions` su GC.Spread.Sheets, non pubblico (TASK 73).
 */

/** Vista dell’hook interno dei barcode, dall’esterno del bundle del core. */
interface BarcodeCoreView {
  Spread?: { Sheets?: { _registerBarcodeFunctions?: () => void } };
}

/**
 * Abilita le formule barcode tramite l’hook interno del core.
 * La registrazione è ripetibile senza duplicare le funzioni.
 * @param {unknown} gc - Namespace fornito dal loader o dal globale del browser.
 * @returns {boolean} - True dopo l’invocazione dell’hook; false con avviso se manca.
 */
export function install(gc: unknown): boolean {
  // L’host fornisce un namespace non tipizzato: verifica i membri opzionali senza imporre una classe concreta.
  const register = (gc as BarcodeCoreView | null | undefined)?.Spread?.Sheets
    ?._registerBarcodeFunctions;
  if (typeof register !== 'function') {
    console.warn(
      '[sheetsmith/spread-sheets-barcode] no Sheetsmith core found (GC.Spread.Sheets._registerBarcodeFunctions is missing); install the @sheetsmith core under the @mescius/spread-sheets name, load the barcode add-in after it, and BC_* formulas will evaluate.',
    );
    return false;
  }
  register();
  return true;
}
