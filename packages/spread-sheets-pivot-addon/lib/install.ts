/** Vista minima del namespace per verificare la disponibilità del core peer. */
interface CoreView {
  Spread?: { Sheets?: { Workbook?: unknown } };
}

/**
 * Verifica che il namespace fornito esponga il costruttore Workbook.
 * Le pivot sono già nel core; non serve registrare funzionalità.
 * @param {unknown} gc - Namespace fornito dal loader o dal globale del browser.
 * @returns {boolean} - True se il costruttore esiste, altrimenti false con avviso.
 */
export function install(gc: unknown): boolean {
  // L’host fornisce un namespace non tipizzato: verifica i membri opzionali senza imporre una classe concreta.
  const sheets = (gc as CoreView | null | undefined)?.Spread?.Sheets;
  if (typeof sheets?.Workbook !== 'function') {
    console.warn(
      '[sheetsmith/spread-sheets-pivot-addon] no Sheetsmith core found (GC.Spread.Sheets.Workbook is missing); install the @sheetsmith core under the @mescius/spread-sheets name, load the pivot-addon add-in after it, and the pivot-table engine will be there.',
    );
    return false;
  }
  return true;
}
