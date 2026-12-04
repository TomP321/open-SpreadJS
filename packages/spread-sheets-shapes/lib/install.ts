/** Minimal host namespace used to check availability of the spreadsheet peer. */
interface CoreView {
  Spread?: { Sheets?: { Workbook?: unknown } };
}

/**
 * Checks the host for a Workbook constructor. No registration is necessary
 * because the worksheet shape collection is already provided by the core.
 * @param gc Namespace provided by the module loader or browser global.
 * @returns True when the constructor exists; otherwise warns and returns false.
 */
export function install(gc: unknown): boolean {
  // The host supplies an untyped namespace; probe its optional members without imposing a concrete core class.
  const sheets = (gc as CoreView | null | undefined)?.Spread?.Sheets;
  if (typeof sheets?.Workbook !== 'function') {
    console.warn('[opensheets/spread-sheets-shapes] no OpenSheets core found (GC.Spread.Sheets.Workbook is missing); install the @opensheets core under the @mescius/spread-sheets name, load the shapes add-in after it, and the auto-shape layer will be there.');
    return false;
  }
  return true;
}
