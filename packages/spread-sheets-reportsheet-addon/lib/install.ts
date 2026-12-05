/**
 * Controllo del peer condiviso dai tre formati (ESM, CJS e script tag UMD).
 * Il core implementa già il tipo di foglio report/template (`GC.Spread.Report`); il contratto dell’add-on
 * consiste solo nel verificare il core senza modificarlo. A differenza
 * delle funzioni barcode `BC_*`, protette dal metodo interno
 * `_registerBarcodeFunctions`, questa funzionalità non richiede attivazione.
 * Se in futuro il core richiedesse un'attivazione analoga, `install` sarebbe
 * il punto in cui chiamare il relativo metodo interno.
 */

/** Parte del namespace del core necessaria per verificare il peer. */
interface CoreView {
  Spread?: { Sheets?: { Workbook?: unknown } };
}

/**
 * Verifica la presenza del costruttore Workbook senza registrare tipi,
 * modificare workbook o installare un motore report separato.
 * @param {unknown} gc - namespace fornito dal peer o dal loader del browser.
 * @returns {boolean} - true se il costruttore esiste; altrimenti emette un avviso e restituisce false.
 */
export function install(gc: unknown): boolean {
  // Il namespace arriva senza tipo: verifica i membri opzionali senza imporre una classe concreta del core.
  const sheets = (gc as CoreView | null | undefined)?.Spread?.Sheets;
  if (typeof sheets?.Workbook !== 'function') {
    console.warn(
      '[sheetsmith/spread-sheets-reportsheet-addon] no Sheetsmith core found (GC.Spread.Sheets.Workbook is missing); install the @sheetsmith core under the @mescius/spread-sheets name, load the reportsheet-addon add-in after it, and the report/template sheet type will be there.',
    );
    return false;
  }
  return true;
}
