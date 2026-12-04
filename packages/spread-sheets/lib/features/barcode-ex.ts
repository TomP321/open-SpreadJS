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

/** Barcode sparkline constructors are available in the core. Load @opensheets/spread-sheets-barcode to register their BC_* worksheet formulas. */
export const Barcode: BarcodeNamespace = {
  /** Shared base for barcode sparkline extensions; on its own it has no symbology descriptor or calculation function. */
  BarcodeBase: asClass(BarcodeExBase),
  /** Numeric and punctuation barcode extension with an optional label and a wide-to-narrow ratio of 2 or 3. The check-digit option is stored but does not change the encoder. */
  Codabar: barcodeClass('Codabar'),
  /** Linear ASCII barcode extension. The codeSet option is validated and stored, but the encoder chooses its own subset. */
  Code128: barcodeClass('Code128'),
  /** Linear barcode extension for uppercase letters, digits and selected punctuation. Supports a check digit and ratios of 2 or 3; fullASCII is partial (the renderer uppercases the text rather than encoding the full extension alphabet). */
  Code39: barcodeClass('Code39'),
  /** Stacked barcode extension exposing the BC_CODE49 descriptor and value calculation. @remarks Not implemented: the renderer draws a placeholder matrix, not a scannable Code 49 symbol. */
  Code49: barcodeClass('Code49'),
  /** Linear barcode extension for uppercase alphanumeric text and punctuation. Full ASCII support is partial: the painter uppercases text instead of encoding the full extension alphabet. */
  Code93: barcodeClass('Code93'),
  /** Matrix barcode extension with automatic ECC200 encoding. Other ECC modes, explicit symbol sizes, encoding modes and structured append arguments are rejected; an unencodable payload can produce placeholder modules. */
  DataMatrix: barcodeClass('DataMatrix'),
  /** Retail barcode extension accepting 12 digits (check digit supplied by the encoder) or 13 digits with a valid check digit. The addOn argument is not supported; single nonzero digit values can be accepted by the argument layer without a valid symbol. */
  EAN13: barcodeClass('EAN13'),
  /** Retail barcode extension accepting 7 digits (check digit supplied by the encoder) or 8 digits with a valid check digit. Single digits can pass formula validation without producing a valid symbol. */
  EAN8: barcodeClass('EAN8'),
  /** GS1-128 barcode extension for text or parenthesized application-identifier groups. The encoder inserts group separators but does not verify GS1 business rules for individual identifiers. */
  GS1_128: barcodeClass('GS1_128'),
  /** Stacked barcode extension with error correction and optional row/column counts. Explicit dimensions must have sufficient codeword capacity; the compact option is stored but not honored by the renderer. */
  PDF417: barcodeClass('PDF417'),
  /** QR barcode extension with UTF-8 byte encoding, error correction and automatic or explicit mask. Validation accepts versions 1–14, but the encoder supports only versions through 10 (larger requested versions are clamped); model and connection options do not affect encoding. Oversized payloads can produce placeholder modules. */
  QRCode: barcodeClass('QRCode'),
};
export { infoForSymbology } from './barcode-args.ts';
