import type { BarcodePaintSpec } from './barcode-types.ts';
import {
  code93Label,
  code128Label,
  gs1128Label,
  codabarLabel,
} from './barcode-linear.ts';
import { eanCheck } from './barcode-ean.ts';
/** Human-readable payload used for the "show label" text (EAN keeps digits+check). */
export function barcodeLabel(spec: BarcodePaintSpec): string {
  switch (spec.symbology) {
    case 'CODE39':
      return spec.data.toUpperCase();
    case 'CODE93':
      return code93Label(spec.data);
    case 'CODE128':
      return code128Label(spec.data);
    case 'GS1_128':
      return gs1128Label(spec.data);
    case 'CODABAR':
      return codabarLabel(spec.data);
    case 'EAN13': {
      const digits = spec.data.replace(/\D/g, '');
      return digits.length >= 12
        ? digits.slice(0, 12) + String(eanCheck(digits.slice(0, 12)))
        : digits;
    }
    case 'EAN8': {
      const digits = spec.data.replace(/\D/g, '');
      return digits.length >= 7
        ? digits.slice(0, 7) + String(eanCheck(digits.slice(0, 7)))
        : digits;
    }
    default:
      return spec.data;
  }
}
