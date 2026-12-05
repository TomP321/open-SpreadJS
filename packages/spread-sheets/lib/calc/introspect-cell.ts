import type { Worksheet } from '../model.ts';
import type { CalcEngine, FormulaCell } from './engine.ts';
import type { FormulaInfo, CellsInfo } from './introspect-types.ts';
import { localizeFormulaText } from './parser.ts';
import { getActiveCalcLanguagePackage } from './language-packages.ts';

function isInside(sheet: Worksheet, row: number, col: number): boolean {
  return (
    row >= 0 &&
    col >= 0 &&
    row < sheet.getRowCount() &&
    col < sheet.getColumnCount()
  );
}

export function formulaCellAt(
  engine: CalcEngine,
  sheet: Worksheet,
  row: number,
  col: number,
): FormulaCell | undefined {
  if (!isInside(sheet, row, col)) return undefined;
  return engine.formulas.get(engine.key(sheet, row, col));
}

/**
 * The stored formula of a cell, in the key order the trial emits. A cell
 * without a formula yields an empty object: the trial leaves every declared
 * field `undefined` there.
 */
export function formulaInformationOf(
  engine: CalcEngine,
  sheet: Worksheet,
  row: number,
  col: number,
  storedFormula?: string | null,
): FormulaInfo {
  const info: FormulaInfo = {};
  const cell = formulaCellAt(engine, sheet, row, col);
  const text = cell ? cell.text : (storedFormula ?? null);
  if (text === null) return info;
  info.hasFormula = true;
  info.isArrayFormula = Boolean(sheet._arrayFormula(row, col));
  info.formula = text;
  // TASK 89: the engine's official slot for the localized display form.
  info.formulaWithCulture = localizeFormulaText(
    text,
    getActiveCalcLanguagePackage(),
    engine.isR1C1(),
  );
  const spill = cell?.spill;
  if (spill && engine.allowDynamicArray()) {
    info.isDynamicArray = true;
    info.baseRange = {
      row,
      col,
      rowCount: spill.rowCount,
      colCount: spill.colCount,
    };
  }
  return info;
}

/**
 * Cells that take part in a calculation cycle, ordered the way the trial lists
 * them: sheet order, then row, then column.
 */
export function circularReferences(engine: CalcEngine): CellsInfo[] {
  const cells: FormulaCell[] = [];
  for (const key of engine.cycleCells) {
    const cell = engine.formulas.get(key);
    if (cell) cells.push(cell);
  }
  const workbook = engine.workbook;
  cells.sort((a, b) => {
    const sheetDelta =
      workbook.getSheetIndex(a.sheet.name()) -
      workbook.getSheetIndex(b.sheet.name());
    return sheetDelta || a.row - b.row || a.col - b.col;
  });
  return cells.map((cell) => ({
    row: cell.row,
    col: cell.col,
    rowCount: 1,
    colCount: 1,
    sheetName: cell.sheet.name(),
  }));
}
