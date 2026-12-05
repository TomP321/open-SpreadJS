import { ConditionRuleBase, RuleType, CF } from './cf-base.ts';
import { numericValues } from './cf-scale-statistics.ts';
import type { NormalConditionRule } from './cf-normal-rule.ts';

/** Range-level rule matching (top/bottom, unique, duplicate, average). */
export function rangeRuleMatches(
  sheet: { getValue(r: number, c: number): unknown },
  rule: ConditionRuleBase,
  row: number,
  column: number,
  value: unknown,
): boolean {
  const type = rule.ruleType();
  const numeric = numericValues(sheet, rule.ranges());
  if (type === RuleType.top10Rule) {
    // The numeric rule discriminator, not instanceof, selects the normal-rule contract.
    const normal = rule as NormalConditionRule;
    const rank = Number(normal.rankValue);
    if (typeof value !== 'number') return false;
    const topType = Number(normal.typeValue);
    const sorted = [...numeric].sort((a, b) =>
      topType === CF.Top10ConditionType.bottom ? a - b : b - a,
    );
    const count = normal.isPercent()
      ? Math.max(1, Math.ceil((numeric.length * rank) / 100))
      : rank;
    return sorted.slice(0, count).includes(value);
  }
  if (type === RuleType.uniqueRule || type === RuleType.duplicateRule) {
    let count = 0;
    for (const range of rule.ranges())
      for (let r = range.row; r < range.row + range.rowCount; r++)
        for (let c = range.col; c < range.col + range.colCount; c++)
          if (Object.is(sheet.getValue(r, c), value)) count++;
    return type === RuleType.uniqueRule ? count === 1 : count > 1;
  }
  if (type === RuleType.averageRule) {
    if (typeof value !== 'number' || !numeric.length) return false;
    const mean = numeric.reduce((a, b) => a + b, 0) / numeric.length;
    const sd = Math.sqrt(
      numeric.reduce((a, b) => a + (b - mean) ** 2, 0) / numeric.length,
    );
    // The numeric rule discriminator, not instanceof, selects the normal-rule contract.
    const average = rule as NormalConditionRule;
    switch (Number(average.typeValue)) {
      case CF.AverageConditionType.above:
        return value > mean;
      case CF.AverageConditionType.below:
        return value < mean;
      case CF.AverageConditionType.equalOrAbove:
        return value >= mean;
      case CF.AverageConditionType.equalOrBelow:
        return value <= mean;
      case CF.AverageConditionType.above1StdDev:
        return value > mean + sd;
      case CF.AverageConditionType.below1StdDev:
        return value < mean - sd;
      case CF.AverageConditionType.above2StdDev:
        return value > mean + 2 * sd;
      case CF.AverageConditionType.below2StdDev:
        return value < mean - 2 * sd;
      case CF.AverageConditionType.above3StdDev:
        return value > mean + 3 * sd;
      case CF.AverageConditionType.below3StdDev:
        return value < mean - 3 * sd;
      default:
        return false;
    }
  }
  if (type === RuleType.dateOccurringRule) {
    // The numeric rule discriminator, not instanceof, selects the normal-rule contract.
    const normal = rule as NormalConditionRule;
    let date: Date | null = null;
    if (value instanceof Date) date = value;
    else if (typeof value === 'number')
      date = new Date(Math.round((value - 25569) * 86400000));
    if (!date) return false;
    const now = new Date();
    const day = 86400000;
    const start = (d: Date) =>
      new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    const today = start(now),
      target = start(date);
    switch (Number(normal.typeValue)) {
      case CF.DateOccurringType.today:
        return target === today;
      case CF.DateOccurringType.yesterday:
        return target === today - day;
      case CF.DateOccurringType.tomorrow:
        return target === today + day;
      case CF.DateOccurringType.last7Days:
        return target >= today - 7 * day && target <= today;
      case CF.DateOccurringType.thisMonth:
        return (
          date.getMonth() === now.getMonth() &&
          date.getFullYear() === now.getFullYear()
        );
      case CF.DateOccurringType.lastMonth: {
        const d = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        return (
          date.getMonth() === d.getMonth() &&
          date.getFullYear() === d.getFullYear()
        );
      }
      case CF.DateOccurringType.nextMonth: {
        const d = new Date(now.getFullYear(), now.getMonth() + 1, 1);
        return (
          date.getMonth() === d.getMonth() &&
          date.getFullYear() === d.getFullYear()
        );
      }
      case CF.DateOccurringType.thisYear:
        return date.getFullYear() === now.getFullYear();
      case CF.DateOccurringType.lastYear:
        return date.getFullYear() === now.getFullYear() - 1;
      case CF.DateOccurringType.nextYear:
        return date.getFullYear() === now.getFullYear() + 1;
      default:
        return false;
    }
  }
  return false;
}
