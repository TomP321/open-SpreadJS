import type { Condition } from './conditions.ts';
import { conditionState } from './condition-state.ts';
import { asNumber } from './condition-conversion.ts';
import { compareValues, compareNumbers } from './condition-comparison.ts';
import { Compare, ConditionType } from './condition-enums.ts';

export function evaluateNumericCondition(
  this: Condition,
  evaluator: unknown,
  baseRow: number,
  baseColumn: number,
  actual: unknown,
): boolean {
  const state = conditionState(this);
  const expected = this.getExpected(evaluator, baseRow, baseColumn);
  // TASK 100: treatNullValueAsZero compares blank cells as 0, like the trial.
  const actualNumber = actual == null || actual === '' ? NaN : asNumber(actual);
  if (
    state.treatNullAsZero_ &&
    Number.isNaN(actualNumber) &&
    (actual == null || actual === '')
  ) {
    const zero = compareValues(0, expected, state.cmp ?? Compare.equalsTo);
    if (!state.ignoreBlank_) return zero;
  }
  if (state.args.integerValue && !Number.isInteger(asNumber(actual)))
    return false;
  // TASK 139 (battery `g1.filter_api`, official `Condition(1 /* numberCondition */,
  // {compareType: 0, expected: 'odd'})` hides EVERY row, probe `evaluate -> false`): the
  // trial's numberCondition compares NUMBERS — a non-numeric actual never matches, so text
  // rows are filtered out even when the text equals the expected value. cellValueCondition
  // keeps the loose comparison (the CF cellValue rules match text values on the trial).
  if (state.conType === ConditionType.numberCondition)
    return compareNumbers(
      actualNumber,
      asNumber(expected),
      state.cmp ?? Compare.equalsTo,
    );
  return compareValues(actual, expected, state.cmp ?? Compare.equalsTo);
}
