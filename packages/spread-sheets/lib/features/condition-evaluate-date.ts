import type { Condition } from './conditions.ts';
import { conditionState } from './condition-state.ts';
import { serialDate } from './condition-date.ts';
import { dynamicDateOccurs } from './condition-date-window.ts';
import { timeFraction } from './condition-conversion.ts';
import { DateCompare } from './condition-enums.ts';

export function evaluateDateExCondition(
  this: Condition,
  actual: unknown,
): boolean {
  const state = conditionState(this);
  const date = serialDate(actual);
  if (!date) return false;
  const expected = Number(state.args.expected);
  const typeId =
    state.args.expectTypeId === undefined
      ? undefined
      : Number(state.args.expectTypeId);
  if (typeId === undefined) return dynamicDateOccurs(expected, date);
  switch (typeId) {
    case 1:
      return date.getFullYear() === expected;
    case 2: // QuarterType (trial-measured): 0 = Jan-Mar ... 3 = Oct-Dec
      return Math.floor(date.getMonth() / 3) === expected;
    case 3: // trial stores the zero-based month index (All Dates in Period: January = 0)
      return date.getMonth() === expected;
    case 4: // trial's fromWeek matches the day of week (Sunday = 0, measured on the trial)
      return date.getDay() === expected;
    case 5:
      return date.getDate() === expected;
    case 6: {
      // Year To Date (trial filter): January 1 of `current year + expected` up to today
      const now = new Date();
      const today = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
      ).getTime();
      return (
        date.getFullYear() === now.getFullYear() + expected &&
        date.getTime() <= today
      );
    }
    default:
      return false;
  }
}

export function evaluateTimeCondition(
  this: Condition,
  evaluator: unknown,
  baseRow: number,
  baseColumn: number,
  actual: unknown,
): boolean {
  const state = conditionState(this);
  const expected = this.getExpected(evaluator, baseRow, baseColumn);
  const actualFraction = timeFraction(actual);
  const expectedFraction = timeFraction(expected);
  if (!Number.isFinite(actualFraction) || !Number.isFinite(expectedFraction))
    return false;
  // TASK 134 (battery 5 `createTimeValidator` JSON): the trial's own between form stores
  // item1=5 / item2=3 (lower bound 5 = "at or after", upper bound 3 = "at or before");
  // evaluated that way the trial's boundary results match. Known gap: the trial's
  // single-comparison time forms store 4/2 (see battery 5 `timeCon`), whose boundary
  // semantics could not be pinned down on the trial without ambiguity.
  switch (state.cmp ?? DateCompare.equalsTo) {
    case DateCompare.equalsTo:
      return actualFraction === expectedFraction;
    case DateCompare.notEqualsTo:
      return actualFraction !== expectedFraction;
    case DateCompare.before:
      return actualFraction < expectedFraction;
    case DateCompare.beforeEqualsTo:
      return actualFraction <= expectedFraction;
    case DateCompare.after:
      return actualFraction > expectedFraction;
    default:
      return actualFraction >= expectedFraction;
  }
}
