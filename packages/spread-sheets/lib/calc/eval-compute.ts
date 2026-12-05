import type { CalcEngine, FormulaCell } from './engine.ts';
import {
  Value,
  ErrorThrown,
  CalcError,
  isReference,
  isLambda,
  error,
  ErrorCode,
  isArray,
  ScalarValue,
  normalizeNumber,
} from './values.ts';
import { implicitIntersect, ExternalRangeArray, scalar } from './evaluate.ts';

export function computeFormula(engine: CalcEngine, cell: FormulaCell): void {
  if (
    cell.row >= cell.sheet.getRowCount() ||
    cell.col >= cell.sheet.getColumnCount()
  ) {
    cell.value = null;
    return;
  }
  const arrayRange = cell.sheet._arrayFormula(cell.row, cell.col);
  const ctx =
    cell.context ??
    (cell.context = engine.contextFor(
      cell.sheet,
      cell.row,
      cell.col,
      engine.allowDynamicArray(),
    ));
  ctx.arrayMode = engine.allowDynamicArray() || Boolean(arrayRange);
  let result: Value;
  try {
    result = engine.evaluator.evaluate(cell.ast, ctx);
  } catch (thrown) {
    if (thrown instanceof ErrorThrown) result = thrown.value;
    else if (thrown instanceof CalcError) result = thrown;
    else throw thrown;
  }
  if (isReference(result)) {
    const scalarResult = implicitIntersect(ctx, result);
    result = scalarResult === null ? 0 : scalarResult;
  }
  // Legacy scalar coercion of a loaded external range follows the same
  // implicit-intersection rules as internal references (trial probe
  // `io2:update-after`: 2x2 range in scalar position answers #VALUE!).
  if (result instanceof ExternalRangeArray && !ctx.arrayMode)
    result = scalar(ctx, result);
  // A lambda that reaches a cell has no scalar value to show: the trial (and
  // Excel) answers `#CALC!` for it.
  if (isLambda(result)) result = error(ErrorCode.calc);
  if (arrayRange) {
    engine.applyArrayFormula(cell, result, arrayRange);
    return;
  }
  if (isArray(result) && engine.allowDynamicArray())
    engine.applySpill(cell, result);
  else {
    if (isArray(result)) result = result.at(0, 0);
    engine.clearSpill(cell);
    // Keep legacy cell payloads unchanged after array/reference/lambda handling.
    let value: ScalarValue =
      result === undefined ? null : (result as ScalarValue);
    if (typeof value === 'number') value = normalizeNumber(value);
    cell.value = value;
    cell.sheet._setCalculatedValue(cell.row, cell.col, value);
  }
}
