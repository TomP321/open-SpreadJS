import type { ISlicerRangeConditional } from './types.ts';
import { cellValue, cellText, inRange } from './data-cell-values.ts';
import type { GeneralSlicerData } from './general-data.ts';
import type { GeneralDataState } from './data-model-state.ts';

export function generalSlicerDataExclusive(
  receiver: GeneralSlicerData,
  columnName: string,
): string[] {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as GeneralDataState;
  const index = state.getColumnIndex(columnName);
  if (index < 0) return [];
  const seen = new Map<string, true>();
  const result: string[] = [];
  for (const row of state.data) {
    const text = cellText(row[index]);
    if (!seen.has(text)) {
      seen.set(text, true);
      result.push(text);
    }
  }
  return result;
}

export function generalSlicerDataExclusiveIndexOf(
  receiver: GeneralSlicerData,
  columnName: string,
  rowIndex: number,
): number {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as GeneralDataState;
  const index = state.getColumnIndex(columnName);
  if (index < 0) return -1;
  const text = cellText(state.data[rowIndex]?.[index]);
  return state.exclusive(columnName).indexOf(text);
}

export function generalSlicerDataGetData(
  receiver: GeneralSlicerData,
  columnName: string,
  range?: ISlicerRangeConditional,
): string[] {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as GeneralDataState;
  const index = state.getColumnIndex(columnName);
  if (index < 0) return [];
  const out: string[] = [];
  for (const row of state.data) {
    const value = cellValue(row[index]);
    if (range && !inRange(value, range)) continue;
    out.push(cellText(row[index]));
  }
  return out;
}

export function generalSlicerDataGetRowIndexes(
  receiver: GeneralSlicerData,
  columnName: string,
  exclusiveRowIndex: number,
): number[] {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as GeneralDataState;
  const texts = state.exclusive(columnName);
  const wanted = texts[exclusiveRowIndex];
  if (wanted === undefined) return [];
  const index = state.getColumnIndex(columnName);
  const out: number[] = [];
  state.data.forEach((row, r) => {
    if (cellText(row[index]) === wanted) out.push(r);
  });
  return out;
}
