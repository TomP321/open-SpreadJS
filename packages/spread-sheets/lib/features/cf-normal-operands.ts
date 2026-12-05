import type { NormalConditionRule } from './cf-normal-rule.ts';
import { normalConditionRuleState } from './cf-normal-state.ts';
import { RuleType } from './cf-base.ts';
import { cellExpr } from './cf-cell-expression.ts';

export function normalRuleOperator(this: NormalConditionRule): number | null {
  const state = normalConditionRuleState(this);
  const op = this.operatorValue;
  if (op === undefined) return null;
  // TASK 134 battery 5 (`text1.get`, battery 5b `text1`): specific-text rules answer their raw
  // `TextComparisonOperators` value (`contains` = 0). Cell-value rules answer every explicit operator
  // (supervisor trial probe: equalsTo 0, notEqualsTo 1, greaterThan 2, greaterThanOrEqualsTo 3 are all kept;
  // only a rule created without an operator answers null).
  if (state.ruleTypeValue === RuleType.specificTextRule) return op;
  if (state.ruleTypeValue !== RuleType.cellValueRule) return null;
  return op;
}

export function normalRuleType(this: NormalConditionRule): number | null {
  const state = normalConditionRuleState(this);
  const type = state.ruleTypeValue;
  if (
    type === RuleType.top10Rule ||
    type === RuleType.averageRule ||
    type === RuleType.dateOccurringRule
  ) {
    return this.typeValue;
  }
  return null;
}

export function normalRuleRank(this: NormalConditionRule): number | null {
  const state = normalConditionRuleState(this);
  if (state.ruleTypeValue === RuleType.top10Rule) return this.rankValue;
  return null;
}

export function normalRuleValue1(this: NormalConditionRule): unknown {
  const state = normalConditionRuleState(this);
  const type = state.ruleTypeValue;
  if (type === RuleType.cellValueRule) {
    if (!this.value1Specified) return cellExpr(this.value1Value);
    return cellExpr(this.value1Value);
  }
  if (type === RuleType.formulaRule) return '=' + this.formulaValue;
  // Battery 5 `dup.get`/`uniq.get`: duplicate/unique rules carry no bound at all and answer
  // `undefined`; the other rule kinds answer null.
  if (type === RuleType.duplicateRule || type === RuleType.uniqueRule)
    return undefined;
  return null;
}

export function normalRuleValue2(this: NormalConditionRule): unknown {
  const state = normalConditionRuleState(this);
  const type = state.ruleTypeValue;
  if (type === RuleType.duplicateRule || type === RuleType.uniqueRule)
    return undefined; // batt5 `dup.get.value2`
  if (type === RuleType.cellValueRule) {
    if (!this.value1Specified) return undefined;
    // Battery 5 `cellStr.get.value2`/`notEqStr.v2`: an empty (or never-given) value2 mirrors
    // value1; a real bound (`gtNum.v2` with `''` under a numeric value1) stays its own text.
    if (
      !this.value2Specified ||
      (this.value2Value === '' && typeof this.value1Value !== 'number')
    ) {
      return cellExpr(this.value1Value);
    }
    return cellExpr(this.value2Value);
  }
  if (type === RuleType.formulaRule) return '=' + this.formulaValue;
  return null;
}

export function normalRuleFormula(this: NormalConditionRule): unknown {
  const state = normalConditionRuleState(this);
  const type = state.ruleTypeValue;
  if (type === RuleType.formulaRule) return this.formulaValue;
  // TASK 146 probe (probe-cf-new, official New Formatting Rule): a between/notBetween cell-value
  // rule answers formula() undefined — the mirror belongs to single-operand rules only.
  const op = this.operatorValue;
  if (
    type === RuleType.cellValueRule &&
    this.value1Specified &&
    typeof this.value1Value !== 'number' &&
    op !== 6 &&
    op !== 7
  ) {
    return String(cellExpr(this.value1Value)).slice(1);
  }
  return undefined;
}
