import type { Condition } from './conditions.ts';
import { Criteria } from './validator-enums.ts';
import { type JsonRecord } from '../serialization.ts';
import { serializeValue } from '../serialization.ts';
import { rangeToAddress } from './validation-address.ts';
import type { DefaultDataValidator } from './default-data-validator.ts';
import { validatorState } from './validator-state.ts';

export function writeValidatorJSON(receiver: DefaultDataValidator): JsonRecord {
  const state = validatorState(receiver);
  // TASK 134 (battery 5 `dv*.json` + trial probe): the trial writes `comparisonOperator` (only
  // for the single-value comparison criteria), then `type`, the `condition`, `highlightStyle`,
  // the optionals, and `ranges` last.
  const result: JsonRecord = {};
  const condition = state.conditionValue;
  const single = !!condition && !condition.item1();
  const op = state.comparisonOperator();
  // TASK 149 (ex/dv-settings-notbetween-pair-official): the trial also writes the outer
  // `comparisonOperator` for the `not between` composite (7) — the plain `between` pair stays without it.
  const writesOperator =
    !!condition &&
    [
      Criteria.wholeNumber,
      Criteria.decimalValues,
      Criteria.date,
      Criteria.time,
      Criteria.textLength,
    ].includes(state.typeValue) &&
    (single || (single === false && op === 7));
  if (writesOperator) result.comparisonOperator = op;
  // TASK 149 (ex/dv-error-error-fill/dv-message-input-fill-official): the trial omits `type` for
  // the default Any-value validator (probed entries carry no type at all).
  if (state.typeValue !== Criteria.anyValue) result.type = state.typeValue;
  if (condition) {
    if (state.ranges_.length) condition.ranges(state.ranges_);
    result.condition = serializeValue(state.conditionToJSON(condition));
  }
  result.highlightStyle = state.highlight;
  if (state.errorMessageValue) result.errorMessage = state.errorMessageValue;
  if (state.errorStyleValue) result.errorStyle = state.errorStyleValue;
  if (state.errorTitleValue) result.errorTitle = state.errorTitleValue;
  if (state.inputMessageValue) result.inputMessage = state.inputMessageValue;
  if (state.inputTitleValue) result.inputTitle = state.inputTitleValue;
  if (!state.dropdownValue) result.inCellDropdown = false;
  if (!state.showErrorMessageValue) result.showErrorMessage = false;
  if (!state.showInputMessageValue) result.showInputMessage = false;
  if (!state.ignoreBlankValue) result.ignoreBlank = false;
  result.ranges = state.ranges_.length
    ? state.ranges_.map(rangeToAddress).join(', ')
    : '';
  return result;
}

export function writeValidatorConditionJSON(
  receiver: DefaultDataValidator,
  condition: Condition,
): JsonRecord {
  const state = validatorState(receiver);
  const json = condition.toJSON();
  // TASK 134 (battery 2 `deleteCol.st.validations`): the ranges the record actually covers win
  // over any ranges an imported condition still carries, so structure changes show up in JSON.
  const ranges = state.ranges_.length ? state.ranges_ : condition.ranges();
  if (ranges.length) {
    json.ranges = ranges.map((range) => ({
      row: range.row,
      col: range.col,
      rowCount: range.rowCount,
      colCount: range.colCount,
    }));
  } else delete json.ranges;
  return json;
}
