import type { Worksheet } from '../worksheet.ts';
import type { ICalcEngine } from '../calc.ts';

export function suspendCalcService(sheet: Worksheet, _ignoreDirty = false): void {
    sheet.batch.calc++;
}

export function resumeCalcService(sheet: Worksheet, recalcAll = false): void {
    sheet.batch.calc = Math.max(0, sheet.batch.calc - 1);
    sheet.flushCalc(recalcAll);
}

export function _resumeWorkbookCalc(sheet: Worksheet, recalcAll = false): void {
    sheet.flushCalc(recalcAll);
}

export function recalcAll(sheet: Worksheet, _refreshAll = false): void {
    sheet.calcEngine?.recalcAll?.();
}

export function _setCalcEngine(sheet: Worksheet, engine?: ICalcEngine): void {
    sheet.calcEngine = engine;
}
