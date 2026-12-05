import { Criteria } from './validator-enums.ts';
import { Condition } from './conditions.ts';
import { asRecord } from '../object-access.ts';
import { deserializeValue } from '../serialization.ts';
import { addressToRange } from './validation-address.ts';
import type { DefaultDataValidator } from './default-data-validator.ts';
import { validatorState } from './validator-state.ts';

export function readValidatorJSON(
  receiver: DefaultDataValidator,
  data: object,
): void {
  const state = validatorState(receiver);
  const json = asRecord(deserializeValue(data));
  state.reset();
  state.typeValue = Number(json.type ?? Criteria.anyValue);
  if (json.comparisonOperator !== undefined)
    state.comparisonOperatorValue = Number(json.comparisonOperator);
  if (json.errorMessage !== undefined)
    state.errorMessageValue = String(json.errorMessage);
  if (json.errorStyle !== undefined)
    state.errorStyleValue = Number(json.errorStyle);
  if (json.errorTitle !== undefined)
    state.errorTitleValue = String(json.errorTitle);
  if (json.inputMessage !== undefined)
    state.inputMessageValue = String(json.inputMessage);
  if (json.inputTitle !== undefined)
    state.inputTitleValue = String(json.inputTitle);
  if (json.inCellDropdown !== undefined)
    state.dropdownValue = !!json.inCellDropdown;
  if (json.showErrorMessage !== undefined)
    state.showErrorMessageValue = !!json.showErrorMessage;
  if (json.showInputMessage !== undefined)
    state.showInputMessageValue = !!json.showInputMessage;
  if (json.ignoreBlank !== undefined)
    state.ignoreBlankValue = !!json.ignoreBlank;
  if (json.highlightStyle !== undefined)
    state.highlight =
      typeof json.highlightStyle === 'string'
        ? json.highlightStyle
        : JSON.stringify(json.highlightStyle);
  if (json.condition) state.conditionValue = Condition.fromJSON(json.condition);
  const ranges = json.ranges;
  if (typeof ranges === 'string')
    state.ranges_ = ranges.trim()
      ? ranges.split(',').map((address) => addressToRange(address))
      : [];
}
