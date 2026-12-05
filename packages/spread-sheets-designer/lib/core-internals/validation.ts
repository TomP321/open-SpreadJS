import type { GC } from '@mescius/spread-sheets';
import type { DataValidator, GCRoot } from './contract-types.ts';
import { extendView } from './view-helpers.ts';

/** `DataValidation.createNumberValidator` viewed with the `null` second bound the core accepts. */
export interface NumberValidatorFactory {
  createNumberValidator(
    typeOperator: GC.Spread.Sheets.ConditionalFormatting.ComparisonOperators,
    v1: unknown,
    v2?: unknown,
    isIntegerValue?: boolean,
  ): DataValidator;
}
export function dataValidationFactory(
  gc: GCRoot,
): NumberValidatorFactory & GCRoot['Spread']['Sheets']['DataValidation'] {
  return extendView<
    NumberValidatorFactory,
    GCRoot['Spread']['Sheets']['DataValidation']
  >(gc.Spread.Sheets.DataValidation);
}
