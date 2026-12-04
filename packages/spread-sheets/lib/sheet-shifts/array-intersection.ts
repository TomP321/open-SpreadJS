import type { Worksheet } from '../worksheet.ts';
import { VIEW } from './enums.ts';

/** True when [index, index+amount) on the axis cuts through an array-formula range. */
export function _intersectsArray(sheet: Worksheet, axis: 'row' | 'col', index: number, amount: number): boolean {
    if (!sheet._hasArrayFormulas) return false;
    for (const [r, c, cell] of sheet.area(VIEW).cells.entries()) {
      const array = cell.arrayFormula;
      if (!array) continue;
      const from = axis === 'row' ? r : c;
      const size = axis === 'row' ? array.rowCount || 1 : array.colCount || 1;
      if (from < index + amount && index < from + size) return true;
    }
    return false;
}
