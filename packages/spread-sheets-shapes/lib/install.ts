/** Namespace minimo per verificare la disponibilità del peer del core. */
interface CoreView {
  Spread?: { Sheets?: { Workbook?: unknown } };
}

/**
 * Verifica la presenza del costruttore Workbook. Non serve registrare
 * la funzionalità: la collezione di forme è già nel core.
 * @param {unknown} gc - namespace fornito dal peer o dal loader del browser.
 * @returns {boolean} - true se il costruttore esiste; altrimenti emette un avviso e restituisce false.
 */
export function install(gc: unknown): boolean {
  // Il namespace arriva senza tipo: verifica i membri opzionali senza imporre una classe concreta del core.
  const sheets = (gc as CoreView | null | undefined)?.Spread?.Sheets;
  if (typeof sheets?.Workbook !== 'function') {
    console.warn(
      '[sheetsmith/spread-sheets-shapes] no Sheetsmith core found (GC.Spread.Sheets.Workbook is missing); install the @sheetsmith core under the @mescius/spread-sheets name, load the shapes add-in after it, and the auto-shape layer will be there.',
    );
    return false;
  }
  return true;
}
