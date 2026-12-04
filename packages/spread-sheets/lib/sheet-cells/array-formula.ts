import type { Worksheet } from '../worksheet.ts';
import { coordinate, count } from '../sheet-common.ts';
import { GC } from '../generated/enums.ts';

const { SheetArea } = GC.Spread.Sheets;
const VIEW = SheetArea.viewport;

export function setArrayFormula(sheet: Worksheet,
    row: number,
    col: number,
    rowCount: number,
    colCount: number,
    value: string,
    area = VIEW,
  ): void {
    coordinate(row);
    coordinate(col);
    count(rowCount);
    count(colCount);
    if (!rowCount || !colCount) throw new RangeError('Array formula range must be non-empty');
    sheet.suspendCalcService();
    try {
      sheet.setFormula(row, col, value, area);
      if (area === VIEW) {
        const cell = sheet.ensure(row, col, area);
        cell.arrayFormula = { rowCount, colCount };
        // TASK 134 probe `p.arraydelete2`: the trial protects array-formula ranges from
        // structural cuts (`_intersectsArray` in sheet-shifts).
        sheet._hasArrayFormulas = true;
        sheet.calcEngine?.formulaChanged?.(sheet, row, col, cell.formula ?? null);
      }
    } finally {
      sheet.resumeCalcService();
    }
}

export function _arrayFormula(sheet: Worksheet, row: number, col: number): { rowCount: number; colCount: number } | undefined {
    return sheet.areas.get(VIEW)?.cells.peek(row, col)?.arrayFormula;
}
