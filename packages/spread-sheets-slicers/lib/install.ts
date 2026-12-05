/** Controllo del peer condiviso dalle entry ESM, CommonJS e browser. */

/** Parte del namespace del core necessaria per verificare il peer. */
interface CoreView {
  Spread?: { Sheets?: { Workbook?: unknown } };
}

/**
 * Verifica la presenza del costruttore Workbook: gli slicer sono già nel core.
 * @param {unknown} gc - namespace fornito dal peer o dal loader del browser.
 * @returns {boolean} - true se il costruttore esiste; altrimenti emette un avviso e restituisce false.
 */
export function install(gc: unknown): boolean {
  // Il namespace arriva senza tipo: verifica i membri opzionali senza imporre una classe concreta del core.
  const sheets = (gc as CoreView | null | undefined)?.Spread?.Sheets;
  if (typeof sheets?.Workbook !== 'function') {
    console.warn(
      '[sheetsmith/spread-sheets-slicers] no Sheetsmith core found (GC.Spread.Sheets.Workbook is missing); install the @sheetsmith core under the @mescius/spread-sheets name, load the slicers add-in after it, and the slicer/timeline layer will be there.',
    );
    return false;
  }
  return true;
}
