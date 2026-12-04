import type { CalcEngine, RangeDep, FormulaCell } from './engine.ts';
import { forEachIndexEntry } from './deps-formula-index.ts';

export function formulasInRange(engine: CalcEngine, dep: RangeDep): FormulaCell[] {
    const memoKey = `${dep.sheetId}:${dep.r1}:${dep.c1}:${dep.r2}:${dep.c2}`;
    if (engine.rangeMemoVersion !== engine.graphVersion) {
      engine.rangeDepMemo.clear();
      engine.rangeMemoVersion = engine.graphVersion;
    } else {
      const memo = engine.rangeDepMemo.get(memoKey);
      if (memo) return memo;
    }
    const result = collectFormulasInRange(engine, dep);
    engine.rangeDepMemo.set(memoKey, result);
    return result;
}

function collectFormulasInRange(engine: CalcEngine, dep: RangeDep): FormulaCell[] {
    const result: FormulaCell[] = [];
    const sheetMap = engine.bySheet.get(dep.sheetId);
    if (!sheetMap || !sheetMap.size) return result;
    if (dep.c1 === dep.c2) {
      const column = engine.formulaColumns.get(dep.sheetId)?.get(dep.c1);
      if (!column) return result;
      forEachIndexEntry(column, (key) => {
        const cell = engine.formulas.get(key);
        if (cell && cell.row >= dep.r1 && cell.row <= dep.r2) result.push(cell);
      });
      return result;
    }
    if (dep.r1 === dep.r2) {
      const row = engine.formulaRows.get(dep.sheetId)?.get(dep.r1);
      if (!row) return result;
      forEachIndexEntry(row, (key) => {
        const cell = engine.formulas.get(key);
        if (cell && cell.col >= dep.c1 && cell.col <= dep.c2) result.push(cell);
      });
      return result;
    }
    for (let row = dep.r1; row <= dep.r2; row++) {
      const rowSet = engine.formulaRows.get(dep.sheetId)?.get(row);
      forEachIndexEntry(rowSet, (key) => {
        const cell = engine.formulas.get(key);
        if (cell && cell.col >= dep.c1 && cell.col <= dep.c2) result.push(cell);
      });
    }
    return result;
}
