import type { CalcEngine, FormulaCell } from './engine.ts';
import type { Worksheet } from '../worksheet.ts';
import type { AstNode } from './parser.ts';

export function installFormula(engine: CalcEngine,
    sheet: Worksheet,
    row: number,
    col: number,
    ast: AstNode,
    text: string,
    preserveValue: boolean,
    key?: string,
  ): void {
    key ??= engine.key(sheet, row, col);
    engine.graphVersion++;
    // TASK 141: keep the structured-reference text counter exact across replacements.
    const previous = engine.formulas.get(key);
    if (previous?.text.includes('[')) engine.bracketFormulaCount = Math.max(0, engine.bracketFormulaCount - 1);
    const cell: FormulaCell = {
      key,
      sheet,
      row,
      col,
      ast,
      text,
      order: ++engine.orderCounter,
      value: preserveValue ? engine.getCellValue(sheet, row, col) : null,
      volatile: engine.isVolatileAst(ast, sheet),
      cellDeps: [],
      rangeDeps: [],
    };
    engine.formulas.set(key, cell);
    // TASK 141: formulas with '[' in their text can carry structured (table) references; the
    // counter lets `tablesChanged` skip the full rebuild when none exist.
    if (text.includes('[')) engine.bracketFormulaCount++;
    const sheetId = engine.sheetId(sheet);
    engine.bySheet.get(sheetId)!.set(`${row}:${col}`, cell);
    engine.indexFormula(sheetId, row, col, key);
    engine.registerDependencies(cell);
    engine.bindCustomFunctions(cell);
    if (cell.volatile) engine.volatileCells.add(key);
    else engine.volatileCells.delete(key);
}

export function registerExistingFormula(engine: CalcEngine, sheet: Worksheet, row: number, col: number, formula: string): void {
    const key = engine.key(sheet, row, col);
    engine.removeFormula(key);
    const text = formula.replace(/^=/, '');
    try {
      const ast = engine.compile(text);
      engine.installFormula(sheet, row, col, ast, text, true);
    } catch {
      // Invalid imported formula: keep its text but do not calculate it.
    }
}

export function registerStoredFormula(engine: CalcEngine, sheet: Worksheet, row: number, col: number, formula: string): void {
    const text = formula.replace(/^=/, '');
    let ast: AstNode | undefined;
    try {
      ast = engine.compile(text);
    } catch {
      ast = undefined;
    }
    if (ast) engine.installFormula(sheet, row, col, ast, text, true);
}
