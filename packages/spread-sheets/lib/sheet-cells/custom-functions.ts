import type { Worksheet } from '../worksheet.ts';
import { assertCustomFunction } from '../calc/functions-api.ts';

export function addCustomFunction(sheet: Worksheet, fn: import('../calc/functions-api.ts').CalcFunction): void {
    assertCustomFunction(fn);
    sheet.calcEngine?.addFunction?.(fn, sheet);
}

export function getCustomFunction(sheet: Worksheet, name: string): unknown {
    // The trial's public getter only sees the functions registered on this
    // sheet; workbook-scope functions stay invisible here.
    return sheet.calcEngine?.getSheetFunction?.(sheet, name);
}

export function removeCustomFunction(sheet: Worksheet, name: string): void {
    sheet.calcEngine?.removeCustomFunction?.(name, sheet);
}

export function clearCustomFunctions(sheet: Worksheet): void {
    sheet.calcEngine?.clearFunctions?.(sheet);
}
