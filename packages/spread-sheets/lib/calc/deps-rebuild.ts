import type { CalcEngine } from './engine.ts';

export function rebuildFormulas(engine: CalcEngine, calculate = true): void {
    engine.formulas.clear();
    engine.bracketFormulaCount = 0; // TASK 141: the re-registration loop below recounts
    engine.bySheet.clear();
    engine.cellDependents.clear();
    engine.rangeEntries.clear();
    engine.columnRanges.clear();
    engine.singleRowRanges.clear();
    engine.formulaColumns.clear();
    engine.formulaRows.clear();
    engine.rowBuckets.clear();
    engine.longRanges.clear();
    engine.cycleCells.clear();
    engine.cachedCycles = new Set<string>();
    engine.cycleScanVersion = -1;
    engine.topoOrder = undefined;
    engine.topoVersion = -1;
    engine.volatileCells.clear();
    engine.spillOwners.clear();
    engine.spillTouched.clear();
    engine.pending.length = 0;
    for (const sheet of engine.workbook.sheets) {
      engine.sheetId(sheet);
      for (const [row, col, , formula] of sheet._storedCells())
        if (formula) engine.registerStoredFormula(sheet, row, col, formula);
    }
    if (calculate) engine.recalculate(undefined, true, 1);
}

export function loadFormulas(engine: CalcEngine, ): void {
    engine.formulas.clear();
    engine.bracketFormulaCount = 0; // TASK 141
    engine.bySheet.clear();
    engine.cellDependents.clear();
    engine.rangeEntries.clear();
    engine.columnRanges.clear();
    engine.singleRowRanges.clear();
    engine.formulaColumns.clear();
    engine.formulaRows.clear();
    engine.rowBuckets.clear();
    engine.longRanges.clear();
    engine.cycleCells.clear();
    engine.cachedCycles = new Set<string>();
    engine.cycleScanVersion = -1;
    engine.topoOrder = undefined;
    engine.topoVersion = -1;
    engine.volatileCells.clear();
    engine.spillOwners.clear();
    engine.spillTouched.clear();
    engine.pending.length = 0;
    engine.nameCache.clear();
    engine.lastParsed = undefined;
    engine.sheetIds = new WeakMap();
    engine.nextSheetId = 1;
    for (const sheet of engine.workbook.sheets) {
      engine.sheetId(sheet);
      for (const [row, col, , formula] of sheet._storedCells())
        if (formula) engine.registerStoredFormula(sheet, row, col, formula);
    }
}
