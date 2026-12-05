import type { PivotTableItemSlicer } from './pivot-item-slicer.ts';
import type { Worksheet } from '../../worksheet.ts';
import type { PivotItemState } from './pivot-connection-state.ts';
import { PivotSlicerData } from './pivot-item-data.ts';
import { findPivotTarget } from './pivot-slicer-target.ts';

export function bindPivotItems(
  receiver: PivotTableItemSlicer,
  sheet: Worksheet,
  ptName: string,
  field: string,
): void {
  // Internal view of the original receiver, keeping the private fields and prototype methods intact.
  const state = receiver as unknown as PivotItemState;
  state._bindSheet(sheet);
  state.pivotData = new PivotSlicerData(
    () => state.pivots()[0] ?? findPivotTarget(state._sheet, ptName),
    field,
  );
  state.bindData(state.pivotData, field);
  state.customProps.pivotTables = [ptName];
  state.customProps.captionName = field;
  state.customProps.slicerCacheName = state.nameInFormula();
  // Trial: pivot slicers track their anchors by default (dynamicMove true).
  state.propsValue().dynamicMove = true;
  state.pushSelection();
}

export function pushPivotItems(receiver: PivotTableItemSlicer): void {
  // Internal view of the original receiver, keeping the private fields and prototype methods intact.
  const state = receiver as unknown as PivotItemState;
  state.pivotData?.refresh();
  const selected = state.pivotData?.getSelectedIndexes(state.columnNameValue);
  const keys =
    selected === null || selected === undefined
      ? null
      : selected
          .map((index) => state.pivotData!.keys[index])
          .filter((key): key is string => key !== undefined);
  for (const pivot of state.pivots())
    pivot._setSlicerSelection(
      state.columnNameValue,
      keys && keys.length === (state.pivotData?.keys.length ?? 0) ? null : keys,
    );
}

export function applyPivotItemIndexes(
  receiver: PivotTableItemSlicer,
  indexes: readonly number[],
): void {
  // Internal view of the original receiver, keeping the private fields and prototype methods intact.
  const state = receiver as unknown as PivotItemState;
  const data = state.pivotData;
  if (!data) return;
  data.refresh();
  const valid = indexes.filter(
    (index) => index >= 0 && index < data.keys.length,
  );
  if (valid.length && valid.length < data.keys.length)
    data.doFilter(state.columnNameValue, { exclusiveRowIndexes: [...valid] });
  else data.doUnfilter(state.columnNameValue);
}
