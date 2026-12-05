import { asRecord } from '../object-access.ts';
import type { Condition } from './conditions.ts';
import { conditionState } from './condition-state.ts';
import { asText } from './condition-conversion.ts';
import { TextCompare } from './condition-enums.ts';
import { textMatches } from './condition-comparison.ts';
import { evaluateFormula } from '../calc/api.ts';
import { type Worksheet } from '../worksheet.ts';

export function evaluateTextCondition(
  this: Condition,
  evaluator: unknown,
  baseRow: number,
  baseColumn: number,
  actual: unknown,
): boolean {
  const state = conditionState(this);
  const expected = asText(this.getExpected(evaluator, baseRow, baseColumn));
  // TASK 100: useWildCards (on by default, like the trial) lets `*` and `?` in the
  // expected text act as wildcards for an equals-to comparison.
  if (
    state.wildCards_ &&
    (expected.includes('*') || expected.includes('?')) &&
    (state.cmp ?? TextCompare.equalsTo) === TextCompare.equalsTo
  ) {
    const pattern = new RegExp(
      `^${expected
        .replace(/[.+^${}()|[\]\\]/g, '\\$&')
        .replace(/\*/g, '.+')
        .replace(/\?/g, '.')}$`,
      state.ignoreCase_ ? 'i' : '',
    );
    return pattern.test(asText(actual));
  }
  return textMatches(
    asText(actual),
    expected,
    state.cmp ?? TextCompare.equalsTo,
    state.ignoreCase_,
  );
}

export function evaluateFormulaCondition(
  this: Condition,
  evaluator: unknown,
  baseRow: number,
  baseColumn: number,
): boolean {
  const state = conditionState(this);
  const formula = String(state.args.formula ?? '');
  if (!formula) return false;
  try {
    // The public evaluator parameter is unknown; preserve the engine call and catch fallback.
    const result = evaluateFormula(
      evaluator as Worksheet,
      formula.startsWith('=') ? formula : `=${formula}`,
      baseRow,
      baseColumn,
    );
    // Formula results include error records as well as scalars; preserve raw property access.
    return !!result && !asRecord(result).error;
  } catch {
    return false;
  }
}
