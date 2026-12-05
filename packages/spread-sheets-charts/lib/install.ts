/**
 * Verifica dell’host condivisa da ESM, CJS e UMD/script tag.
 * La collezione worksheet.charts e i grafici sono nel core; a differenza delle formule BC_*,
 * non richiedono attivazione. `install` non modifica l’host. Se una build
 * futura richiederà un’attivazione, questo sarà il punto in cui invocare
 * il relativo hook interno (per BC_* è `_registerBarcodeFunctions`).
 */

/** Parte del namespace del core da verificare per individuare un host valido. */
interface CoreView {
  Spread?: { Sheets?: { Workbook?: unknown } };
}

/**
 * Verifica che il namespace fornito esponga il costruttore Workbook.
 * La registrazione dei grafici non è necessaria; verifiche ripetute non modificano l’host.
 * @param {unknown} gc - Namespace fornito dal loader o dal globale del browser.
 * @returns {boolean} - True se il costruttore esiste, altrimenti false con avviso.
 */
export function install(gc: unknown): boolean {
  // L’host fornisce un namespace non tipizzato: verifica i membri opzionali senza imporre una classe concreta.
  const sheets = (gc as CoreView | null | undefined)?.Spread?.Sheets;
  if (typeof sheets?.Workbook !== 'function') {
    console.warn(
      '[sheetsmith/spread-sheets-charts] no Sheetsmith core found (GC.Spread.Sheets.Workbook is missing); install the @sheetsmith core under the @mescius/spread-sheets name, load the charts add-in after it, and the chart layer will be there.',
    );
    return false;
  }
  return true;
}
