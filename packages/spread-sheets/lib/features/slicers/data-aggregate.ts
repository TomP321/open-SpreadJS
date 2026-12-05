import { GC } from '../../generated/enums.ts';
import type { ISlicerRangeConditional } from './types.ts';
import { cellValue, asNumber, inRange } from './data-cell-values.ts';
import type { GeneralSlicerData } from './general-data.ts';
import type { GeneralDataState } from './data-model-state.ts';

const SlicerAggregateType = GC.Spread.Slicers.SlicerAggregateType;

function variance(numbers: number[], population: boolean): number {
  if (!numbers.length) return 0;
  const mean = numbers.reduce((a, b) => a + b, 0) / numbers.length;
  const sum = numbers.reduce((a, b) => a + (b - mean) * (b - mean), 0);
  const divisor = population ? numbers.length : numbers.length - 1;
  return divisor > 0 ? sum / divisor : 0;
}

function std(numbers: number[], population: boolean): number {
  return Math.sqrt(variance(numbers, population));
}

export function generalSlicerDataAggregateData(
  receiver: GeneralSlicerData,
  columnName: string,
  aggregateType: number,
  range?: ISlicerRangeConditional,
): number {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as GeneralDataState;
  const index = state.getColumnIndex(columnName);
  if (index < 0) return 0;
  const values = state.data
    .map((row) => cellValue(row[index]))
    .filter((value) => !range || inRange(value, range));
  const numbers = values
    .map(asNumber)
    .filter((value): value is number => value !== null);
  switch (aggregateType) {
    case SlicerAggregateType.count:
      return numbers.length;
    case SlicerAggregateType.counta:
      return values.filter((v) => v !== null && v !== undefined && v !== '')
        .length;
    case SlicerAggregateType.sum:
      return numbers.reduce((a, b) => a + b, 0);
    case SlicerAggregateType.average:
      return numbers.length
        ? numbers.reduce((a, b) => a + b, 0) / numbers.length
        : 0;
    case SlicerAggregateType.max:
      return numbers.length ? Math.max(...numbers) : 0;
    case SlicerAggregateType.min:
      return numbers.length ? Math.min(...numbers) : 0;
    case SlicerAggregateType.product:
      return numbers.reduce((a, b) => a * b, 1);
    case SlicerAggregateType.stdev:
      return std(numbers, false);
    case SlicerAggregateType.stdevp:
      return std(numbers, true);
    case SlicerAggregateType.vars:
      return variance(numbers, false);
    case SlicerAggregateType.varp:
      return variance(numbers, true);
    default:
      return 0;
  }
}
