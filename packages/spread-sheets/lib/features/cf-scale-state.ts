import type { Range } from '../primitives.ts';
import { type JsonRecord } from '../serialization.ts';
import type { ScaleRule } from './cf-scale-rule.ts';

export interface ScaleRuleState {
  ruleTypeValue: number;
  rangesValue: Range[];
  writePriorityStop(result: JsonRecord): void;
  _minValueSet: boolean;
  _midValueSet: boolean;
  _maxValueSet: boolean;
}

// This view accesses existing private/protected members on the original receiver, without copying its state.
export function scaleRuleState(value: ScaleRule): ScaleRuleState {
  return value as unknown as ScaleRuleState;
}
