import { Range } from '../primitives.ts';
import { Condition } from './conditions.ts';
import type { DefaultDataValidator } from './default-data-validator.ts';
import { type JsonRecord } from '../serialization.ts';

export type ValidatorState = Omit<DefaultDataValidator, never> & {
  conditionValue?: Condition;
  typeValue: number;
  comparisonOperatorValue?: number;
  ignoreBlankValue: boolean;
  dropdownValue: boolean;
  errorStyleValue: number;
  showErrorMessageValue: boolean;
  showInputMessageValue: boolean;
  errorTitleValue: string;
  errorMessageValue: string;
  inputTitleValue: string;
  inputMessageValue: string;
  highlight: string;
  ranges_: Range[];
  conditionToJSON(condition: Condition): JsonRecord;
};

// The view exposes private state on the original receiver, without copying or changing the class.
export function validatorState(
  validator: DefaultDataValidator,
): ValidatorState {
  // The members are declared on DefaultDataValidator; their visibility is unchanged.
  return validator as unknown as ValidatorState;
}
