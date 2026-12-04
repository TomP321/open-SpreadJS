import { type JsonRecord } from '../serialization.ts';
import { ConditionRuleBase, RuleType, ScaleType } from './cf-base.ts';
import { NormalConditionRule } from './cf-normal-rule.ts';
import { DataBarRule } from './cf-data-bar-rule.ts';
import { IconSetRule } from './cf-icon-set-rule.ts';
import { ScaleRule } from './cf-scale-rule.ts';

export function ruleFromJSON(json: JsonRecord): ConditionRuleBase | null {
  const type = Number(json.ruleType);
  let rule: ConditionRuleBase;
  if (
    type === RuleType.cellValueRule ||
    type === RuleType.specificTextRule ||
    type === RuleType.formulaRule ||
    type === RuleType.dateOccurringRule ||
    type === RuleType.top10Rule ||
    type === RuleType.uniqueRule ||
    type === RuleType.duplicateRule ||
    type === RuleType.averageRule
  )
    rule = new NormalConditionRule(type);
  else if (type === RuleType.dataBarRule) rule = new DataBarRule(ScaleType.automin, 0, ScaleType.automax, 0, '#638ec6', []);
  else if (type === RuleType.iconSetRule) rule = new IconSetRule(0, []);
  else if (type === RuleType.twoScaleRule || type === RuleType.threeScaleRule)
    rule = new ScaleRule(type);
  else rule = new ConditionRuleBase(type);
  rule.readJSON(json);
  return rule;
}
