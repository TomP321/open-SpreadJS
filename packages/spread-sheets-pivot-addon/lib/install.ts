/** Minimal host namespace used to check availability of the spreadsheet peer. */
interface CoreView {
  Spread?: { Sheets?: { Workbook?: unknown } };
}

/**
 * Checks the host for a Workbook constructor. Pivot support already lives
 * in the core, so no features need to be registered.
 * @param gc Namespace provided by the module loader or browser global.
 * @returns True when the constructor exists; otherwise warns and returns false.
 */
export function install(gc: unknown): boolean {
  // The host supplies an untyped namespace; probe its optional members without imposing a concrete core class.
  const sheets = (gc as CoreView | null | undefined)?.Spread?.Sheets;
  if (typeof sheets?.Workbook !== 'function') {
    console.warn('[opensheets/spread-sheets-pivot-addon] no OpenSheets core found (GC.Spread.Sheets.Workbook is missing); install the @opensheets core under the @mescius/spread-sheets name, load the pivot-addon add-in after it, and the pivot-table engine will be there.');
    return false;
  }
  return true;
}
