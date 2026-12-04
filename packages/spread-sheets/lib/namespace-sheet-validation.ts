import { GC as Enums } from './generated/enums.ts';
import {
  DefaultDataValidator,
  // TASK 134 (battery 5 `dvTypes`): the trial's `DataValidation` namespace enumerates the
  // factories in this order; member order is observable through `Object.keys`.
  createNumberValidator,
  createDateValidator,
  createTimeValidator,
  createTextLengthValidator,
  createFormulaValidator,
  createFormulaListValidator,
  createListValidator,
} from './features/data-validation.ts';

export function sheetValidation() {
  return {
    DataValidation: {
      ...Enums.Spread.Sheets.DataValidation,
      DefaultDataValidator,
      createNumberValidator,
      createDateValidator,
      createTimeValidator,
      createTextLengthValidator,
      createFormulaValidator,
      createFormulaListValidator,
      createListValidator,
    },
  };
}
