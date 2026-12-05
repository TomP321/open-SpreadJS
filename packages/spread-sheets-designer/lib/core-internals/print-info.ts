import type { PrintInfo, Worksheet } from './contract-types.ts';
import { extendView } from './view-helpers.ts';

/* ------------------------------------------------------- print info bridge --- */

/**
 * Internal print-info members. `paperSize(value)` additionally views the
 * plain `{width,height,kind}` record our core's PrintInfo merges — the
 * contract types the parameter as a `PaperSize` instance only.
 */
export interface PrintInfoInternals {
  /** Effective margins in hundredths of an inch (set values merged over the defaults). */
  _marginEffective(): Record<string, number>;
  /** Set the paper from a plain size record (same handling as the core's JSON path). */
  paperSize(value: { width: number; height: number; kind: number }): unknown;
  /** The core accepts null to commit automatic numbering (not declared by the contract). */
  firstPageNumber(value: number | null): unknown;
}

export function printInfoInternals(
  printInfo: PrintInfo,
): PrintInfoInternals & PrintInfo {
  return extendView<PrintInfoInternals, PrintInfo>(printInfo);
}

/**
 * `sheet.printInfo()` typed: the contract types the call with an `any`-returning
 * getter/setter overload, so the designer pins the object once here.
 */
export function printInfoOf(sheet: Worksheet): PrintInfo {
  const printInfo: PrintInfo = sheet.printInfo();
  return printInfo;
}
