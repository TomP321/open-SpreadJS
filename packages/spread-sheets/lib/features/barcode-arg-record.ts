import type { BarcodeArgsSource } from './barcode-arg-values.ts';
import { argValue, asText } from './barcode-arg-values.ts';
import { infoForSymbology } from './barcode-info.ts';
/**
 * The trial's argument record: the passed properties keyed by the descriptor names, in
 * descriptor order, followed by `type` and `isBarcode`.
 */
export function barcodeRecord(
  symbology: string,
  args: BarcodeArgsSource,
): Record<string, unknown> {
  const info = infoForSymbology(symbology);
  if (!info) return { text: asText(argValue(args, 0)), isBarcode: true };
  const record: Record<string, unknown> = { text: asText(argValue(args, 0)) };
  for (let index = 1; index < info.properties.length; index++) {
    const value = argValue(args, index);
    if (value === undefined) continue;
    record[info.properties[index]!] = value;
  }
  record.type = info.type;
  record.isBarcode = true;
  return record;
}
