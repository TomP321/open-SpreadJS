import type { Worksheet } from '../worksheet.ts';
import { invalidatePrintLines } from '../print-doc.ts';

export function isPrintLineVisible(sheet: Worksheet, value?: boolean): boolean {
    if (value === undefined) return sheet._printLineVisible || sheet.options.printLineVisible === true;
    sheet._printLineVisible = !!value;
    invalidatePrintLines(sheet);
    sheet.invalidateLayout();
    return true;
}
