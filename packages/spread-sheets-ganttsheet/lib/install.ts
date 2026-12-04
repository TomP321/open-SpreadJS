/**
 * Host handshake shared by the three distributions (ESM, CJS, script-tag UMD).
 *
 * All of the Gantt sheet type (`GC.Spread.Sheets.GanttSheet` and its machinery) lives in the core, so the add-in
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
 * Checks the host namespace without activating or modifying the Gantt model.
 *
 * @param gc - Core namespace supplied by the module loader or browser host.
 * @returns Whether the namespace exposes a workbook constructor. An invalid
 * host produces a diagnostic warning; the check does not inspect Gantt APIs.
 */
export function install(gc: unknown): boolean {
  // The host supplies an untyped namespace; probe its optional members without imposing a concrete core class.
  const sheets = (gc as CoreView | null | undefined)?.Spread?.Sheets;
  if (typeof sheets?.Workbook !== 'function') {
    console.warn('[opensheets/spread-sheets-ganttsheet] no OpenSheets core found (GC.Spread.Sheets.Workbook is missing); install the @opensheets core under the @mescius/spread-sheets name, load the ganttsheet add-in after it, and the Gantt sheet type will be there.');
    return false;
  }
  return true;
}
