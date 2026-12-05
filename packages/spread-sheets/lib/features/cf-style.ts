import type { ConditionalFormats } from './conditional-formatting.ts';
import { Style } from '../primitives.ts';
import { conditionalFormatsState } from './cf-collection-state.ts';
import { RuleType } from './cf-base.ts';
import { rangeRuleMatches } from './cf-range-match.ts';

export function conditionalStyleFor(
  this: ConditionalFormats,
  row: number,
  column: number,
  value: unknown,
): Style | null {
  const state = conditionalFormatsState(this);
  if (!state.rules.length) return null;
  let result: Style | null = null;
  const matching = state.rules
    .filter((rule) => rule.contains(row, column))
    .sort((a, b) => a._priority() - b._priority());
  const visual = this._visualFor(row, column, value);
  if (visual?.backColor)
    result = Object.assign(new Style(), { backColor: visual.backColor });
  for (const rule of matching) {
    let style = rule.evaluate(state.sheet, row, column, value);
    if (
      !style &&
      (rule.ruleType() === RuleType.top10Rule ||
        rule.ruleType() === RuleType.uniqueRule ||
        rule.ruleType() === RuleType.duplicateRule ||
        rule.ruleType() === RuleType.averageRule ||
        rule.ruleType() === RuleType.dateOccurringRule)
    )
      // The no-argument style accessor returns the style, not the fluent setter receiver.
      if (rangeRuleMatches(state.sheet, rule, row, column, value))
        style = (rule.style() as Style | undefined) ?? new Style();
    if (style) result = Object.assign(result ?? new Style(), style);
    if (rule.stopIfTrue()) break;
  }
  return result;
}
