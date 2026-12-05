import { Condition } from '../conditions.ts';
import { SLICER_BLANK_TEXT } from './types.ts';
import { displayTextOf } from './table-data-matrix.ts';
import type { TableSlicerData } from './table-data.ts';

function conditionFor(text: string): Condition {
  return new Condition(2 /* textCondition */, {
    compareType: 0 /* equalsTo */,
    expected: text === SLICER_BLANK_TEXT ? '' : text,
    useWildCards: false,
    ignoreCase: true,
  });
}

export function tableSlicerDataGetSelectedIndexes(
  receiver: TableSlicerData,
  columnName: string,
): number[] | null {
  const state = receiver;
  const colIndex = state.tableColumnIndex(columnName);
  if (colIndex < 0) return null;
  const items = state.rowFilter()?.getFilterItems(colIndex) ?? [];
  if (!items.length) return null;
  const expected = items.map((item) =>
    String(item.toJSON().expected ?? '').toLowerCase(),
  );
  const out: number[] = [];
  state.getExclusiveData(columnName).forEach((text, index) => {
    if (expected.includes(displayTextOf(text).toLowerCase())) out.push(index);
  });
  return out;
}

export function tableSlicerDataSyncToTable(
  receiver: TableSlicerData,
  columnName: string,
): void {
  const state = receiver;
  const filter = state.rowFilter();
  const colIndex = state.tableColumnIndex(columnName);
  if (!filter || colIndex < 0) return;
  const texts = state.getExclusiveData(columnName);
  const selected = state.getFilteredIndexes(columnName);
  const conditions = selected.map((index: number) =>
    conditionFor(texts[index]),
  );
  if (selected.length && selected.length < texts.length) {
    filter.addFilterItem(colIndex, conditions);
    filter.filter(colIndex);
  } else {
    filter.removeFilterItems(colIndex);
    filter.filter();
  }
}

export function tableSlicerDataClearFromTable(
  receiver: TableSlicerData,
  columnName: string,
): void {
  const state = receiver;
  const filter = state.rowFilter();
  const colIndex = state.tableColumnIndex(columnName);
  if (!filter || colIndex < 0) return;
  filter.removeFilterItems(colIndex);
  filter.filter();
}
