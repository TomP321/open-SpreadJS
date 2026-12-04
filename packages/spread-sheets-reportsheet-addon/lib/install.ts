/**
 * Host handshake shared by the three distributions (ESM, CJS, script-tag UMD).
 *
 * All of the report/template sheet type (`GC.Spread.Report` and its machinery) lives in the core, so the add-in
 * contract here is only "find the core and stay harmless". Unlike the barcode add-in — whose
 * `BC_*` layer the core keeps behind the hidden `_registerBarcodeFunctions` hook — this
 * feature needs no activation, and `install` is a verified no-op. If a future core build
 * gates the feature the way it gates `BC_*`, this is the single place that would call the
 * corresponding hidden hook.
 */

/** The part of the core namespace the add-ins probe for a usable host. */
interface CoreView {
  Spread?: { Sheets?: { Workbook?: unknown } };
}

/**
 * Checks whether the supplied namespace exposes a Workbook constructor.
 * Does not register types, change workbooks or install a separate report engine.
 *
 * @param gc - Namespace supplied by the core peer or browser host.
 * @returns True for a usable host shape; otherwise warns and returns false.
 */
export function install(gc: unknown): boolean {
  // The host supplies an untyped namespace; probe its optional members without imposing a concrete core class.
  const sheets = (gc as CoreView | null | undefined)?.Spread?.Sheets;
  if (typeof sheets?.Workbook !== 'function') {
    console.warn('[opensheets/spread-sheets-reportsheet-addon] no OpenSheets core found (GC.Spread.Sheets.Workbook is missing); install the @opensheets core under the @mescius/spread-sheets name, load the reportsheet-addon add-in after it, and the report/template sheet type will be there.');
    return false;
  }
  return true;
}
