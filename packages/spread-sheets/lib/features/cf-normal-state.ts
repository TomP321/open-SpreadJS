import type { Range } from '../primitives.ts';
import type { Condition } from './cf-base.ts';
import { type JsonRecord } from '../serialization.ts';
import type { NormalConditionRule } from './cf-normal-rule.ts';

export interface NormalConditionRuleState {
  ruleTypeValue: number;
  rangesValue: Range[];
  conditionValue?: Condition;
  writePriorityStop(result: JsonRecord): void;
}

// This view accesses existing private/protected members on the original receiver, without copying its state.
export function normalConditionRuleState(
  value: NormalConditionRule,
): NormalConditionRuleState {
  return value as unknown as NormalConditionRuleState;
}
