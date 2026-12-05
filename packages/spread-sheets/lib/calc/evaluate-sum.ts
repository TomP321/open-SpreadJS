import { type EvalContext } from './evaluate-types.ts';
import {
  ReferenceValue,
  CalcError,
  dateToSerial,
  parseNumberText,
  normalizeNumber,
} from './values.ts';

/** SUM over a single reference value (shared by the evaluator fast path). */
export function sumReferenceValues(
  ctx: EvalContext,
  value: ReferenceValue,
): number | CalcError {
  let total = 0;
  void ctx;
  for (const area of value.areas) {
    const sheet = area.sheet;
    const store = sheet._viewCellStore(),
      bound = sheet._hasBindingValues();
    for (let row = area.r1; row <= area.r2; row++) {
      for (let col = area.c1; col <= area.c2; col++) {
        let raw: unknown;
        if (bound) raw = sheet.getValue(row, col);
        else raw = store ? store.getValue(row, col) : null;
        const cell = raw === undefined ? null : raw;
        switch (true) {
          case typeof cell === 'number':
            total += cell;
            break;
          case cell instanceof CalcError:
            return cell;
          case typeof cell === 'boolean':
            total += cell ? 1 : 0;
            break;
          case cell instanceof Date:
            total += dateToSerial(cell);
            break;
          case typeof cell === 'string': {
            const parsed = parseNumberText(cell);
            if (parsed !== undefined) total += parsed;
            break;
          }
        }
      }
    }
  }
  return normalizeNumber(total);
}
