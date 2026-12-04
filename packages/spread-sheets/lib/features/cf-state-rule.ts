import { ConditionRuleBase, RuleType } from './cf-base.ts';
import { type JsonRecord } from '../serialization.ts';

export class StateRule extends ConditionRuleBase {
  stateValue?: number;
  state(value?: number): number | this {
    // Unset state remains undefined at runtime despite the published number signature.
    if (value === undefined) return this.stateValue as number;
    this.stateValue = value;
    return this;
  }
  isRow(): boolean {
    return this.ruleTypeValue === RuleType.rowStateRule;
  }
  override toJSON(): JsonRecord {
    const result = super.toJSON();
    if (this.stateValue !== undefined) result.state = this.stateValue;
    return result;
  }
  override readJSON(json: JsonRecord): void {
    super.readJSON(json);
    if (json.state !== undefined) this.stateValue = Number(json.state);
  }
}
