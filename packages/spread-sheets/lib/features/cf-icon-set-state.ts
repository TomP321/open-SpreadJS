import type { IconSetRule } from './cf-icon-set-rule.ts';

export interface IconSetRuleState {
  priorityValue?: number;
  stopValue: boolean;
  resetCriteria(): void;
}

// This view accesses existing private/protected members on the original receiver, without copying its state.
export function iconSetRuleState(value: IconSetRule): IconSetRuleState {
  return value as unknown as IconSetRuleState;
}
