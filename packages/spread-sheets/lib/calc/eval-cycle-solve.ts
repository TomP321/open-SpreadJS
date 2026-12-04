import type { CalcEngine, FormulaCell } from './engine.ts';

export function solveCircular(engine: CalcEngine, forward = false): void {
    const cells = [...engine.cycleCells]
      .map((key) => engine.formulas.get(key))
      .filter((cell): cell is FormulaCell => Boolean(cell));
    if (!cells.length) return;
    // The trial walks a cycle in the two directions that the trigger implies,
    // and both are visible through the public API (probe items in
    // `.probe/report-item4k.json`):
    // - an automatic recalculation walks the cell registered last: `=B1+1` and
    //   `=A1+1` with the default 1000 iterations read back 2001 and 2000
    //   (`iter-model.pairLazy`).
    // - `Workbook.calculate()` walks them in registration order: the same pair
    //   calculated that way reads back 3999 and 4000 (`iter-2x.doubleCycle`).
    // A self-referencing cycle has one cell, so both directions agree there and
    // `iter-2x` (6, 2, 16, 1000) and `iter-model.lazySelf` (3) match either way.
    cells.sort((a, b) => (forward ? a.order - b.order : b.order - a.order));
    const maxIterations = Math.max(
      1,
      Number(engine.workbook.options.iterativeCalculationMaximumIterations) || 1000,
    );
    const maxChange = Math.max(0, Number(engine.workbook.options.iterativeCalculationMaximumChange) ?? 0.01);
    if (engine.workbook.options.iterativeCalculation === false) {
      for (const cell of cells) {
        if (cell.value === null) {
          cell.value = 0;
          cell.sheet._setCalculatedValue(cell.row, cell.col, 0);
        }
      }
      return;
    }
    for (let iteration = 0; iteration < maxIterations; iteration++) {
      let maxDelta = 0;
      for (const cell of cells) {
        const previous = engine.getCellValue(cell.sheet, cell.row, cell.col);
        engine.computeFormula(cell);
        const next = cell.value;
        const previousNumber = previous === null ? 0 : previous;
        if (typeof previousNumber === 'number' && typeof next === 'number')
          maxDelta = Math.max(maxDelta, Math.abs(next - previousNumber));
        else if (!Object.is(previous, next)) maxDelta = Math.max(maxDelta, 1);
      }
      if (maxDelta < maxChange) break;
    }
}
