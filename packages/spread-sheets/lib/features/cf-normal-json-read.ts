import type { NormalConditionRule } from './cf-normal-rule.ts';
import { type JsonRecord } from '../serialization.ts';
import { normalConditionRuleState } from './cf-normal-state.ts';
import { cellValue } from './cf-cell-expression.ts';

export function readNormalRuleJSON(
  this: NormalConditionRule,
  json: JsonRecord,
): void {
  const state = normalConditionRuleState(this);
  if (json.operator !== undefined) this.operatorValue = Number(json.operator);
  if (json.text !== undefined)
    this.textValue = json.text === null ? null : String(json.text);
  if (json.formula !== undefined) this.formulaValue = String(json.formula);
  if (json.type !== undefined) this.typeValue = Number(json.type);
  if (json.rank !== undefined) this.rankValue = Number(json.rank);
  if (json.isPercent !== undefined) this.percentValue = !!json.isPercent;
  if (json.value1 !== undefined) {
    this.value1Value = cellValue(json.value1);
    this.value1Specified = true;
  }
  if (json.value2 !== undefined) {
    this.value2Value = cellValue(json.value2);
    this.value2Specified = true;
  }
  // TASK 149b: a BARE empty operand string (`value1:""` / `value2:""`) is what the trial's DIALOG
  // path writes (the API path quotes: `value1:"=\"\""`); reading such JSON back re-arms the flag
  // so the rule re-serializes the dialog form.
  if (json.value1 === '' || json.value2 === '') this.dialogEmptyOperand = true;
  state.conditionValue = this.createCondition();
}
