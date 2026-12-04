import type { ConditionRuleBase } from './cf-base.ts';
import type { ConditionalFormats } from './conditional-formatting.ts';

export type ConditionalFormatsState = {
  rules: ConditionRuleBase[];
  sheet: unknown;
  _epochBump(): void;
};

// This view accesses existing private/protected members on the original receiver, without copying its state.
export function conditionalFormatsState(value: ConditionalFormats): ConditionalFormatsState {
  return value as unknown as ConditionalFormatsState;
}
