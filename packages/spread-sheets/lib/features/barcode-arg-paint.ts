import type { BarcodePaintSpec } from './barcode-types.ts';
import {
  infoForSymbology,
  symbologyKey,
  LINEAR_SYMBOLOGIES,
} from './barcode-info.ts';
import { asText, asNumber } from './barcode-arg-values.ts';
/**
 * Turn the trial's argument record into our paint record.  Everything the trial stores is
 * kept; the paint defaults (colours, label visibility, quiet zone) are applied here so the
 * renderer keeps its own defaults exactly as before.
 */
export function barcodePaintSpec(
  symbology: string,
  record: Record<string, unknown>,
): BarcodePaintSpec {
  const info = infoForSymbology(symbology);
  const key = symbologyKey(info?.type ?? symbology);
  const spec: BarcodePaintSpec = {
    symbology: key,
    data: asText(record.text),
    color: asText(record.color) || '#000',
    backColor: asText(record.backgroundColor) || '#FFF',
  };
  const zone = {
    left: asNumber(record.quietZoneLeft) ?? 0,
    right: asNumber(record.quietZoneRight) ?? 0,
    top: asNumber(record.quietZoneTop) ?? 0,
    bottom: asNumber(record.quietZoneBottom) ?? 0,
  };
  if (key === 'QRCODE') {
    spec.showLabel =
      typeof record.showLabel === 'boolean' ? record.showLabel : false;
    spec.errorLevel = asText(record.errorCorrectionLevel) || 'L';
    const version = asNumber(record.version);
    spec.version = version === undefined ? 'auto' : version;
    const mask = asNumber(record.mask);
    spec.mask = mask === undefined ? 'auto' : mask;
    spec.quietZone = zone;
    return spec;
  }
  const linear = LINEAR_SYMBOLOGIES.includes(key);
  spec.showLabel =
    typeof record.showLabel === 'boolean' ? record.showLabel : linear;
  spec.labelPosition = asText(record.labelPosition) || 'bottom';
  if (record.checkDigit !== undefined) spec.checkDigit = !!record.checkDigit;
  const ratio = asNumber(record.nwRatio);
  if (ratio !== undefined) spec.nwRatio = ratio;
  if (record.fullASCII !== undefined) spec.fullASCII = !!record.fullASCII;
  const codeSet = asNumber(record.codeSet);
  if (codeSet !== undefined) spec.codeSet = codeSet;
  if (key === 'PDF417') {
    const level = asNumber(record.errorCorrectionLevel);
    if (level !== undefined) spec.pdfLevel = level;
    const rows = asNumber(record.rows);
    if (rows !== undefined) spec.pdfRows = rows;
    const columns = asNumber(record.columns);
    if (columns !== undefined) spec.pdfColumns = columns;
    if (record.compact !== undefined) spec.compact = !!record.compact;
  }
  spec.quietZone = zone;
  return spec;
}
