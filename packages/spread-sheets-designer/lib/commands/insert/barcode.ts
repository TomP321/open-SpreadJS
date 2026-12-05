import type { DesignerApi as Designer } from '../../designer-api.ts';
import type { Worksheet } from '../../core-internals.ts';
import { parseA1, selectionRange } from './range.ts';
import { barcodeFormula } from './barcode-formula.ts';

export function applyBarcode(
  d: Designer,
  name: string,
  _args: Record<string, unknown>,
  sheet: Worksheet,
  data: Record<string, unknown>,
): boolean {
  switch (name) {
    case 'applyBarcode': {
      const reference = String(data.location ?? '');
      const target = reference ? parseA1(reference) : selectionRange(d);
      sheet.setFormula(target.row, target.col, barcodeFormula(data));
      return true;
    }
    default:
      return false;
  }
}
