import type { DataBarRule } from './cf-data-bar-rule.ts';

export interface DataBarRuleState {
  priorityValue?: number;
  stopValue: boolean;
  _minValueSet: boolean;
  _maxValueSet: boolean;
}

// This view accesses existing private/protected members on the original receiver, without copying its state.
export function dataBarRuleState(value: DataBarRule): DataBarRuleState {
  return value as unknown as DataBarRuleState;
}
