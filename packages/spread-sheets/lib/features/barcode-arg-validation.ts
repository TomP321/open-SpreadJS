import { asNumber, asText } from './barcode-arg-values.ts';
import { gs1Check, ean8Check } from './barcode-arg-check-digit.ts';
import { pdf417ArgsAccepted } from './barcode-arg-pdf417.ts';

const acceptsNumber = (
  value: unknown,
  allowed: readonly (number | undefined)[],
): boolean => allowed.includes(asNumber(value));
/**
 * Trial-observed argument validation.  Returns `true` when the trial paints the symbol and
 * `false` when it answers `#VALUE!` for the same call.
 */
export function barcodeArgsAccepted(
  symbology: string,
  record: Record<string, unknown>,
): boolean {
  const text = asText(record.text);
  switch (symbology.toUpperCase()) {
    case 'CODABAR':
      // Codabar alphabet (the trial paints `1234-5678`, `+12345678`, `12:34`, `12$34`,
      // `123.456`, `12/34` and rejects `HELLO`/`AB`).
      if (!/^[0-9\-$:/.+]*$/.test(text)) return false;
      if (
        record.nwRatio !== undefined &&
        !acceptsNumber(record.nwRatio, [2, 3])
      )
        return false;
      return true;
    case 'CODE39': {
      const fullAscii = !!record.fullASCII;
      const alphabet = fullAscii ? /^[ -~]*$/ : /^[0-9A-Z\-.$/+% ]*$/;
      if (!alphabet.test(text)) return false;
      if (
        record.nwRatio !== undefined &&
        !acceptsNumber(record.nwRatio, [2, 3])
      )
        return false;
      return true;
    }
    case 'CODE93':
      if (record.fullASCII) return !text || /^[\x00-\x7F]*$/.test(text);
      return /^[0-9A-Z\-.$/+% ]*$/.test(text);
    case 'CODE49':
      return /^[0-9A-Za-z\-.$/+% ]*$/.test(text);
    case 'EAN13': {
      // The trial validates the GS1 check digit on a 13-digit payload; a 12-digit payload
      // is completed.  Passing the `addOn` argument answers `#VALUE!` in every measured
      // form (0, 2, 3, 5, numeric or string, with or without the add-on digits).
      if (!/^[0-9]+$/.test(text)) return false;
      if (record.addOn !== undefined) return false;
      if (/^[1-9]$/.test(text)) return true; // measured: BC_EAN13(1,2,3) paints (single non-zero digit)
      if (text.length === 12) return true;
      if (text.length === 13)
        return gs1Check(text.slice(0, 12)) === Number(text[12]);
      return false;
    }
    case 'EAN8':
      if (!/^[0-9]+$/.test(text)) return false;
      if (/^[0-9]$/.test(text)) return true; // measured: BC_EAN8(1,2,3) and BC_EAN8(0,-1,...) paint
      if (text.length === 7) return true;
      if (text.length === 8)
        return ean8Check(text.slice(0, 7)) === Number(text[7]);
      return false;
    case 'GS1_128':
      return /^[\x00-\x7F]*$/.test(text);
    case 'CODE128':
      if (
        record.codeSet !== undefined &&
        !acceptsNumber(record.codeSet, [0, 1, 2, 3, 4])
      )
        return false;
      return /^[\x00-\x7F]*$/.test(text);
    case 'DATAMATRIX':
      // Only the `ECC200` mode string is accepted.  The trial answers `#VALUE!` for numeric
      // `eccMode` values, `auto`, `ECC00_140`, and for every measured symbol-size argument
      // (0, 2, 10, 12, 14 numeric and "12"/"Automatic" strings).
      if (record.eccMode !== undefined && record.eccMode !== 'ECC200')
        return false;
      for (const key of [
        'ecc200SymbolSize',
        'ecc200EncodingMode',
        'ecc00_140SymbolSize',
        'structuredAppend',
        'structureNumber',
        'fileIdentifier',
      ])
        if (record[key] !== undefined) return false;
      return true;
    case 'PDF417':
      return pdf417ArgsAccepted(text, record);
    case 'QRCODE': {
      const level = record.errorCorrectionLevel;
      if (level !== undefined && !['L', 'M', 'Q', 'H'].includes(asText(level)))
        return false;
      const model = asNumber(record.model);
      if (
        record.model !== undefined &&
        (model === undefined || model < 1 || model > 2)
      )
        return false;
      // Measured: versions 1..14 paint, 0 and 15..19 answer `#VALUE!`.
      const version = asNumber(record.version);
      if (
        record.version !== undefined &&
        (version === undefined || version < 1 || version > 14)
      )
        return false;
      const mask = asNumber(record.mask);
      if (
        record.mask !== undefined &&
        (mask === undefined || mask < 0 || mask > 7)
      )
        return false;
      return true;
    }
    default:
      return true;
  }
}
