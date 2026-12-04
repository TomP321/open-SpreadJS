import { ConditionRuleBase, RuleType } from './cf-base.ts';
import { type JsonRecord } from '../serialization.ts';

/**
 * Rule holding a row or column state code.
 * @remarks Partial: state-driven style evaluation is not implemented by the
 * conditional-format collection, and its JSON loader restores a base rule.
 */
export class StateRule extends ConditionRuleBase {
  stateValue?: number;
  /** Reads or assigns the state code; the getter returns undefined before assignment. */
  state(value?: number): number | this {
    // Unset state remains undefined at runtime despite the published number signature.
    if (value === undefined) return this.stateValue as number;
    this.stateValue = value;
    return this;
  }
  isRow(): boolean {
    return this.ruleTypeValue === RuleType.rowStateRule;
  }
  /** Writes the state code along with base metadata, but does not include rule ranges. */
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
