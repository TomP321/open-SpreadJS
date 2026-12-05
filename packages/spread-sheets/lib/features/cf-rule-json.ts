import { type JsonRecord } from '../serialization.ts';
import { ConditionRuleBase, RuleType, ScaleType } from './cf-base.ts';
import { NormalConditionRule } from './cf-normal-rule.ts';
import { DataBarRule } from './cf-data-bar-rule.ts';
import { IconSetRule } from './cf-icon-set-rule.ts';
import { ScaleRule } from './cf-scale-rule.ts';

export function ruleFromJSON(json: JsonRecord): ConditionRuleBase | null {
  const type = Number(json.ruleType);
  let rule: ConditionRuleBase;
  switch (type) {
    case RuleType.cellValueRule:
    case RuleType.specificTextRule:
    case RuleType.formulaRule:
    case RuleType.dateOccurringRule:
    case RuleType.top10Rule:
    case RuleType.uniqueRule:
    case RuleType.duplicateRule:
    case RuleType.averageRule:
      rule = new NormalConditionRule(type);
      break;
    case RuleType.dataBarRule:
      rule = new DataBarRule(
        ScaleType.automin,
        0,
        ScaleType.automax,
        0,
        '#638ec6',
        [],
      );
      break;
    case RuleType.iconSetRule:
      rule = new IconSetRule(0, []);
      break;
    case RuleType.twoScaleRule:
    case RuleType.threeScaleRule:
      rule = new ScaleRule(type);
      break;
    default:
      rule = new ConditionRuleBase(type);
  }
  rule.readJSON(json);
  return rule;
}
