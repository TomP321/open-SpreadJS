/**
 * TASK 46 item 3: the trial's `BC_*` argument layer.
 *
 * The trial (probe segments bc46k/bcx:record/bc46t on the official core page with the
 * barcode add-on loaded, observed only through the public API) treats the positional
 * formula arguments as the named properties its own `getBarcodeInfo()` descriptor lists:
 * `text, color, backgroundColor, showLabel, labelPosition, ...` in that order.  Only the
 * arguments that were actually passed appear in the value record, which always ends with
 * `type` (the descriptor's type name) and `isBarcode: true`, and the values keep the type
 * they were passed with (`nwRatio: 3`, `labelPosition: "top"`, `showLabel: false`).
 *
 * The trial also answers `#VALUE!` for arguments it cannot use.  The rules below are the
 * combinations observed on the trial (see docs/STATUS.md, TASK 46 item 3); they are
 * deliberately limited to what was measured.
 */
import { asRecord } from '../object-access.ts';
import type { BarcodePaintSpec } from './barcode-types.ts';
import type { BarcodeArgsSource } from './barcode-arg-values.ts';
import { infoForSymbology } from './barcode-info.ts';
import { barcodeRecord } from './barcode-arg-record.ts';
import { barcodeArgsAccepted } from './barcode-arg-validation.ts';
import { barcodePaintSpec } from './barcode-arg-paint.ts';
export type { BarcodeInfo } from './barcode-info.ts';
export {
  BARCODE_INFOS,
  infoForSymbology,
  symbologyKey,
  LINEAR_SYMBOLOGIES,
} from './barcode-info.ts';
export type { BarcodeArgsSource } from './barcode-arg-values.ts';
export { barcodeRecord } from './barcode-arg-record.ts';
export { gs1Check, ean8Check } from './barcode-arg-check-digit.ts';
export { barcodeArgsAccepted } from './barcode-arg-validation.ts';
export { barcodePaintSpec } from './barcode-arg-paint.ts';
/** The parse + validate + paint-spec pipeline used by both the formula and the classes. */
export function barcodeSpecFromArgs(
  symbology: string,
  args: BarcodeArgsSource,
): { record: Record<string, unknown>; spec: BarcodePaintSpec } | null {
  const info = infoForSymbology(symbology);
  if (!info) return null;
  const record = barcodeRecord(info.type, args);
  if (!barcodeArgsAccepted(info.type, record)) return null;
  return { record, spec: barcodePaintSpec(info.type, record) };
}

/**
 * Paint record of a stored barcode value (`{ name: "BC_CODABAR", value: record }`),
 * or `null` when the record cannot be drawn.
 */
export function barcodePaintValue(value: unknown): BarcodePaintSpec | null {
  const record = asRecord(asRecord(value)?.value);
  if (!record || record.isBarcode !== true || typeof record.type !== 'string')
    return null;
  return barcodePaintSpec(record.type, record);
}
