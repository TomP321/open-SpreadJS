/** Shared host check for the ESM, CommonJS and browser entries. */

/** The part of the core namespace the add-ins probe for a usable host. */
interface CoreView {
  Spread?: { Sheets?: { Workbook?: unknown } };
}

/**
 * Checks for the workbook constructor; slicer support itself lives in the core.
 * @param gc Namespace supplied by the consuming module or browser host.
 * @returns True if the constructor exists; otherwise warns and returns false.
 */
export function install(gc: unknown): boolean {
  // The host supplies an untyped namespace; probe its optional members without imposing a concrete core class.
  const sheets = (gc as CoreView | null | undefined)?.Spread?.Sheets;
  if (typeof sheets?.Workbook !== 'function') {
    console.warn('[opensheets/spread-sheets-slicers] no OpenSheets core found (GC.Spread.Sheets.Workbook is missing); install the @opensheets core under the @mescius/spread-sheets name, load the slicers add-in after it, and the slicer/timeline layer will be there.');
    return false;
  }
  return true;
}
