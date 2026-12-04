/**
 * TASK 46 item 3: the `GC.Spread.Sheets.Barcode` symbology classes.
 *
 * Trial shape (probe segments bc46d/bc46e/bc46k on the official core page with the barcode
 * add-on loaded, observed only through the public API):
 * - the namespace exposes `BarcodeBase` plus the eleven symbology classes and nothing else;
 * - every instance is a `GC.Spread.Sheets.Sparklines.SparklineEx` subclass
 *   (`instanceof` is true on the trial, matching the d.ts `extends` clause);
 * - zero-argument constructors, no class statics; the instance reports the formula name
 *   through `name()` (`BC_CODABAR`...) with an empty `typeName`;
 * - `createFunction()` returns a calc-function object named `BC_<TYPE>`;
 * - each prototype owns `getBarcodeInfo()`, returning the trial's argument descriptor
 *   (`fnName`, `minimum`, `maxmum` [sic], `type`, `properties[]`, plus
 *   `acceptsArrayArgIndex` on QRCode). The trial's own key spelling `maxmum` is preserved
 *   verbatim for drop-in compatibility.
 *
 * Behaviour delegates to the same argument layer the built-in `BC_*` formulas use
 * (`features/barcode-args.ts`), so a class instance and the formula produce the identical
 * stored record and the identical painted modules for the same inputs.
 */
import { BarcodeExBase, asClass, barcodeClass, type BarcodeClass } from './barcode-class.ts';
export interface BarcodeNamespace {
  BarcodeBase: BarcodeClass;
  Codabar: BarcodeClass;
  Code128: BarcodeClass;
  Code39: BarcodeClass;
  Code49: BarcodeClass;
  Code93: BarcodeClass;
  DataMatrix: BarcodeClass;
  EAN13: BarcodeClass;
  EAN8: BarcodeClass;
  GS1_128: BarcodeClass;
  PDF417: BarcodeClass;
  QRCode: BarcodeClass;
}

export const Barcode: BarcodeNamespace = {
  BarcodeBase: asClass(BarcodeExBase),
  Codabar: barcodeClass('Codabar'),
  Code128: barcodeClass('Code128'),
  Code39: barcodeClass('Code39'),
  Code49: barcodeClass('Code49'),
  Code93: barcodeClass('Code93'),
  DataMatrix: barcodeClass('DataMatrix'),
  EAN13: barcodeClass('EAN13'),
  EAN8: barcodeClass('EAN8'),
  GS1_128: barcodeClass('GS1_128'),
  PDF417: barcodeClass('PDF417'),
  QRCode: barcodeClass('QRCode'),
};
export { infoForSymbology } from './barcode-args.ts';
