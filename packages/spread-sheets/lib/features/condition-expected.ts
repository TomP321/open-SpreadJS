import type { Condition } from './conditions.ts';
import { conditionState } from './condition-state.ts';
import { type EvalHost } from './conditions.ts';
import { evaluateFormula } from '../calc/api.ts';

export function conditionExpected(
  this: Condition,
  evaluator: unknown,
  baseRow: number,
  baseColumn: number,
): unknown {
  const state = conditionState(this);
  // The public evaluator is unknown; retain the original engine dispatch and catch fallback.
  const sheet = evaluator as EvalHost | undefined;
  const value = state.args.expected;
  const formula = state.args.formula;
  if (typeof formula === 'string' && formula) {
    if (sheet && typeof evaluateFormula === 'function') {
      try {
        return evaluateFormula(
          sheet,
          formula.startsWith('=') ? formula : `=${formula}`,
          baseRow,
          baseColumn,
        );
      } catch {
        return formula;
      }
    }
    return formula;
  }
  if (typeof value === 'string' && value.startsWith('=') && sheet) {
    try {
      return evaluateFormula(sheet, value, baseRow, baseColumn);
    } catch {
      return value;
    }
  }
  return value;
}
