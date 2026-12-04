import type { CalcEngine } from './engine.ts';
import type { Worksheet } from '../worksheet.ts';
import { moveRefsForRange, astToText, adjustRefsForStructure } from './parser.ts';

export function moveRange(engine: CalcEngine,
    sheet: Worksheet,
    fromRow: number,
    fromCol: number,
    toRow: number,
    toCol: number,
    rowCount: number,
    colCount: number,
  ): void {
    const dr = toRow - fromRow,
      dc = toCol - fromCol;
    if (!dr && !dc) return;
    engine.rebuildFormulas(false);
    for (const cell of engine.formulas.values()) {
      const ast = moveRefsForRange(
        cell.ast,
        fromRow,
        fromCol,
        fromRow + rowCount - 1,
        fromCol + colCount - 1,
        toRow,
        toCol,
        dr,
        dc,
        sheet.name(),
        cell.row,
        cell.col,
        rowCount,
        colCount,
        cell.sheet === sheet,
      );
      if (ast !== cell.ast) {
        const text = astToText(ast, { r1c1: engine.isR1C1() });
        if (text !== cell.text) cell.sheet._setFormulaText(cell.row, cell.col, text);
      }
    }
    engine.rebuildFormulas(false);
    engine.recalculate(undefined, true, 1);
}

export function adjustStructure(engine: CalcEngine,
    sheet: Worksheet,
    axis: 'row' | 'col',
    index: number,
    amount: number,
    remove: boolean,
    crossStart?: number,
    crossEnd?: number,
  ): void {
    // Cells already moved in the model; rebuild so formula coordinates match.
    engine.rebuildFormulas(false);
    const sheetName = sheet.name();
    const cross = crossStart !== undefined && crossEnd !== undefined && Number.isFinite(crossStart) ? ([crossStart, crossEnd] as [number, number]) : undefined;
    for (const cell of engine.formulas.values()) {
      const ast = adjustRefsForStructure(
        cell.ast,
        axis,
        index,
        amount,
        remove,
        sheetName,
        cell.sheet === sheet,
        cross,
      );
      const text = astToText(ast, { r1c1: engine.isR1C1() });
      if (text !== cell.text) cell.sheet._setFormulaText(cell.row, cell.col, text);
    }
    engine.rebuildFormulas(false);
    engine.recalculate(undefined, true, 1);
}
