import { type JsonRecord } from '../serialization.ts';
import type { Condition } from './conditions.ts';
import type { Range } from '../primitives.ts';

export interface ConditionState {
  conType: number;
  args: JsonRecord;
  cmp?: number;
  one?: Condition;
  two?: Condition;
  ranges_: Range[];
  ignoreBlank_: boolean;
  ignoreCase_: boolean;
  wildCards_: boolean;
  precise_: boolean;
  treatNullAsZero_: boolean;
  filterRange_?: Range;
}

// This view accesses existing private/protected members on the original receiver, without copying its state.
export function conditionState(value: Condition): ConditionState {
  return value as unknown as ConditionState;
}
