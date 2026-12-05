import type { ConditionRuleBase } from './cf-base.ts';
import type { ConditionalFormats } from './conditional-formatting.ts';

export interface ConditionalFormatsState {
  rules: ConditionRuleBase[];
  sheet: {
    getValue(row: number, column: number): unknown;
    invalidateLayout?: () => void;
  };
  _epochBump(): void;
}

// This view accesses existing private/protected members on the original receiver, without copying its state.
export function conditionalFormatsState(
  value: ConditionalFormats,
): ConditionalFormatsState {
  return value as unknown as ConditionalFormatsState;
}
