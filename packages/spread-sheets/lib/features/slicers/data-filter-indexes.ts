import { GC } from '../../generated/enums.ts';
import { cellValue, cellText, inRange } from './data-cell-values.ts';
import type { GeneralSlicerData } from './general-data.ts';
import type { GeneralDataState } from './data-model-state.ts';

const FilteredOutDataType = GC.Spread.Slicers.FilteredOutDataType;

export function generalSlicerDataGetSelectedIndexes(
  receiver: GeneralSlicerData,
  columnName: string,
): number[] | null {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as GeneralDataState;
  const filter = state.filters.get(columnName);
  if (!filter) return null;
  const texts = state.exclusive(columnName);
  let kept = filter.exclusiveRowIndexes
    ? [...filter.exclusiveRowIndexes]
    : texts.map((_, i) => i);
  if (filter.ranges?.length)
    kept = kept.filter((i) => {
      const index = state.getColumnIndex(columnName);
      return state
        .getRowIndexes(columnName, i)
        .some((r) =>
          filter.ranges!.some((range) =>
            inRange(cellValue(state.data[r]?.[index]), range),
          ),
        );
    });
  return kept;
}

export function generalSlicerDataGetFilteredIndexes(
  receiver: GeneralSlicerData,
  columnName: string,
  _isPreview?: boolean,
): number[] {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as GeneralDataState;
  const texts = state.exclusive(columnName);
  const visible = state.visibleRows();
  const out: number[] = [];
  const seen = new Set<number>();
  const index = state.getColumnIndex(columnName);
  [...visible]
    .sort((a, b) => a - b)
    .forEach((row) => {
      const exclusiveIndex = texts.indexOf(cellText(state.data[row]?.[index]));
      if (exclusiveIndex >= 0 && !seen.has(exclusiveIndex)) {
        seen.add(exclusiveIndex);
        out.push(exclusiveIndex);
      }
    });
  return out;
}

export function generalSlicerDataGetFilteredOutIndexes(
  receiver: GeneralSlicerData,
  columnName: string,
  filteredOutDataType: number,
  _isPreview?: boolean,
): number[] {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as GeneralDataState;
  const texts = state.exclusive(columnName);
  const index = state.getColumnIndex(columnName);
  if (index < 0) return [];
  const filter = state.filters.get(columnName);
  const selfKept = new Set<number>();
  if (filter?.exclusiveRowIndexes)
    filter.exclusiveRowIndexes.forEach((i) => selfKept.add(i));
  else texts.forEach((_, i) => selfKept.add(i));
  if (filter?.ranges?.length)
    texts.forEach((_, i) => {
      const rows = state.getRowIndexes(columnName, i);
      if (
        !rows.some((r) =>
          filter.ranges!.some((range) =>
            inRange(cellValue(state.data[r]?.[index]), range),
          ),
        )
      )
        selfKept.delete(i);
    });
  const otherKept = state.rowsKeptExcept(columnName);
  const otherVisible = new Set<number>();
  state.data.forEach((row, r) => {
    if (otherKept.has(r)) otherVisible.add(texts.indexOf(cellText(row[index])));
  });
  const selfHidden: number[] = [];
  const otherHidden: number[] = [];
  texts.forEach((_, i) => {
    if (!selfKept.has(i)) selfHidden.push(i);
    else if (!otherVisible.has(i)) otherHidden.push(i);
  });
  if (filteredOutDataType === FilteredOutDataType.byCurrentColumn)
    return selfHidden;
  if (filteredOutDataType === FilteredOutDataType.byOtherColumns)
    return otherHidden;
  return [...selfHidden, ...otherHidden];
}

export function generalSlicerDataGetFilteredOutRowIndexes(
  receiver: GeneralSlicerData,
): number[] {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as GeneralDataState;
  const visible = state.visibleRows();
  const out: number[] = [];
  state.data.forEach((_, r) => {
    if (!visible.has(r)) out.push(r);
  });
  return out;
}
