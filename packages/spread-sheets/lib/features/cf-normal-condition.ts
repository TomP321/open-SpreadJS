import type { NormalConditionRule } from './cf-normal-rule.ts';
import { Condition, RuleType } from './cf-base.ts';
import { normalConditionRuleState } from './cf-normal-state.ts';
import { CFType } from './cf-enums.ts';
import { type JsonRecord } from '../serialization.ts';

export function createNormalCondition(this: NormalConditionRule): Condition {
  const state = normalConditionRuleState(this);
  const type = state.ruleTypeValue;
  if (type === RuleType.cellValueRule) {
    if (this.operatorValue === 6 || this.operatorValue === 7) {
      const outer = new Condition(CFType.relationCondition, { compareType: 1 });
      if (this.operatorValue === 6) {
        outer.item1(
          new Condition(CFType.cellValueCondition, {
            compareType: 3,
            expected: this.value1Value,
          }),
        );
        outer.item2(
          new Condition(CFType.cellValueCondition, {
            compareType: 5,
            expected: this.value2Value,
          }),
        );
      } else {
        outer.item1(
          new Condition(CFType.cellValueCondition, {
            compareType: 4,
            expected: this.value1Value,
          }),
        );
        outer.item2(
          new Condition(CFType.cellValueCondition, {
            compareType: 2,
            expected: this.value2Value,
          }),
        );
      }
      return outer;
    }
    const cellValueArgs: JsonRecord = {
      compareType: this.operatorValue,
      expected: this.value1Value,
    };
    // TASK 115 (probe): the trial's cellValue condition carries treatNullValueAsZero=true, the
    // rule ranges and, when the XLSX stored a formula, condition.formula as well.
    cellValueArgs.treatNullValueAsZero = true;
    if (this.formulaValue) cellValueArgs.formula = this.formulaValue;
    const cond = new Condition(CFType.cellValueCondition, cellValueArgs);
    cond.treatNullValueAsZero(true);
    cond.ranges(state.rangesValue);
    return cond;
  }
  if (type === RuleType.specificTextRule) {
    const map: Record<number, number> = { 0: 6, 1: 7, 2: 2, 3: 4 };
    return new Condition(CFType.textCondition, {
      compareType: map[this.operatorValue ?? 0] ?? -1,
      expected: this.textValue,
    });
  }
  if (type === RuleType.formulaRule) {
    return new Condition(CFType.formulaCondition, {
      formula: this.formulaValue,
    });
  }
  if (type === RuleType.dateOccurringRule) {
    return new Condition(CFType.dateCondition, { expected: this.typeValue });
  }
  if (type === RuleType.top10Rule) {
    return new Condition(CFType.top10Condition, { expected: this.rankValue });
  }
  if (type === RuleType.averageRule) {
    return new Condition(CFType.averageCondition, { expected: this.typeValue });
  }
  return new Condition(CFType.uniqueCondition, {});
}
