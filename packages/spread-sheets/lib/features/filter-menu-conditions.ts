import { GC } from '../generated/enums.ts';
import { Condition } from './conditions.ts';
import { Range } from '../primitives.ts';
import { ltext } from '../localization.ts';

export const CF = GC.Spread.Sheets.ConditionalFormatting;
// Custom-dialog condition names: culture-localised, culture-neutral keys.
export const operatorEntries: [string, string][] = [
  ['equals', 'equals'],
  ['doesNotEqual', 'does not equal'],
  ['greaterThan', 'is greater than'],
  ['greaterThanOrEqual', 'is greater than or equal to'],
  ['lessThan', 'is less than'],
  ['lessThanOrEqual', 'is less than or equal to'],
  ['beginsWith', 'begins with'],
  ['doesNotBeginWith', 'does not begin with'],
  ['endsWith', 'ends with'],
  ['doesNotEndWith', 'does not end with'],
  ['contains', 'contains'],
  ['doesNotContain', 'does not contain'],
];
export const filterChoices: Record<
  'Text' | 'Number' | 'Date',
  [string, string][]
> = {
  Text: [
    ['equals', 'Equals...'],
    ['doesNotEqual', 'Does Not Equal...'],
    ['beginsWith', 'Begins With...'],
    ['endsWith', 'Ends With...'],
    ['contains', 'Contains...'],
    ['doesNotContain', 'Does Not Contain...'],
    ['custom', 'Custom Filter...'],
  ],
  Number: [
    ['equals', 'Equals...'],
    ['doesNotEqual', 'Does Not Equal...'],
    ['greaterThan', 'Greater Than...'],
    ['greaterThanOrEqual', 'Greater Than Or Equal To...'],
    ['lessThan', 'Less Than...'],
    ['lessThanOrEqual', 'Less Than Or Equal To...'],
    ['between', 'Between...'],
    ['top10', 'Top 10...'],
    ['aboveAverage', 'Above Average'],
    ['belowAverage', 'Below Average'],
    ['custom', 'Custom Filter...'],
  ],
  Date: [
    ['equals', 'Equals...'],
    ['before', 'Before...'],
    ['after', 'After...'],
    ['between', 'Between...'],
    ['tomorrow', 'Tomorrow'],
    ['today', 'Today'],
    ['yesterday', 'Yesterday'],
    ['nextWeek', 'Next Week'],
    ['thisWeek', 'This Week'],
    ['lastWeek', 'Last Week'],
    ['nextMonth', 'Next Month'],
    ['thisMonth', 'This Month'],
    ['lastMonth', 'Last Month'],
    ['nextQuarter', 'Next Quarter'],
    ['thisQuarter', 'This Quarter'],
    ['lastQuarter', 'Last Quarter'],
    ['nextYear', 'Next Year'],
    ['thisYear', 'This Year'],
    ['lastYear', 'Last Year'],
    ['yearToDate', 'Year To Date'],
    ['allDatesInPeriod', 'All Dates in Period'],
    ['custom', 'Custom Filter...'],
  ],
};
/**
 * Dynamic date-filter choices (trial AutoFilter): stored as
 * `{conType: dateExCondition, expected: DateOccurringType}` (trial-measured JSON);
 * Year To Date uses `expectTypeId: 6` with the year offset as `expected`.
 */
const dynamicDateTypes: Record<string, number> = {
  today: 0,
  yesterday: 1,
  tomorrow: 2,
  thisMonth: 4,
  lastMonth: 5,
  nextMonth: 6,
  thisWeek: 7,
  lastWeek: 8,
  nextWeek: 9,
  nextQuarter: 10,
  thisQuarter: 11,
  lastQuarter: 12,
  nextYear: 13,
  thisYear: 14,
  lastYear: 15,
};
export function dynamicDateCondition(choice: string): Condition | undefined {
  if (choice === 'yearToDate')
    return new Condition(CF.ConditionType.dateExCondition, {
      expected: 0,
      expectTypeId: 6,
    });
  const type = dynamicDateTypes[choice];
  return type === undefined
    ? undefined
    : new Condition(CF.ConditionType.dateExCondition, { expected: type });
}
/** Average filter condition (trial stores `type` = AverageConditionType and the filter range). */
export function averageCondition(rect: Range, type: number): Condition {
  return new Condition(CF.ConditionType.averageCondition, { type }).ranges([
    rect,
  ]);
}
/** Predefined comparison submenu entry key -> condition operator index. */
export const predefinedOperator: Record<string, number> = {
  equals: 0,
  doesNotEqual: 1,
  greaterThan: 2,
  after: 2,
  greaterThanOrEqual: 3,
  lessThan: 4,
  before: 4,
  lessThanOrEqual: 5,
  beginsWith: 6,
  endsWith: 8,
  contains: 10,
  doesNotContain: 11,
};
/** Filter-menu string lookup (`filter.*` language namespace). */
export const ftext = (
  key: string,
  fallback: string,
  ...args: (string | number)[]
) => ltext(`filter.${key}`, fallback, ...args);
export function comparison(
  operator: number,
  value: string,
  kind: string,
): Condition {
  const numeric = [
    CF.ComparisonOperators.equalsTo,
    CF.ComparisonOperators.notEqualsTo,
    CF.ComparisonOperators.greaterThan,
    CF.ComparisonOperators.greaterThanOrEqualsTo,
    CF.ComparisonOperators.lessThan,
    CF.ComparisonOperators.lessThanOrEqualsTo,
  ];
  const text = [
    CF.TextCompareType.beginsWith,
    CF.TextCompareType.doesNotBeginWith,
    CF.TextCompareType.endsWith,
    CF.TextCompareType.doesNotEndWith,
    CF.TextCompareType.contains,
    CF.TextCompareType.doesNotContain,
  ];
  if (operator >= 6)
    return new Condition(CF.ConditionType.textCondition, {
      compareType: text[operator - 6],
      expected: value,
    });
  let expected: number | Date | string = value;
  if (kind === 'Number' && value !== '') expected = Number(value);
  else if (kind === 'Date') expected = new Date(value);
  return new Condition(CF.ConditionType.cellValueCondition, {
    compareType: numeric[operator],
    expected,
  });
}
