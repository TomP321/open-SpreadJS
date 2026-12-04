import type { PivotTableItemSlicer } from './pivot-item-slicer.ts';
import type { JsonRecord } from '../../serialization.ts';
import type { PivotItemState } from './pivot-connection-state.ts';
import { PIVOT_SLICER_CACHE_ID } from './pivot-slicer-target.ts';

export function pivotItemCacheJson(receiver: PivotTableItemSlicer, tabId: number): JsonRecord | null {
  // Internal view of the original receiver, keeping the private fields and prototype methods intact.
  const state = receiver as unknown as PivotItemState;
    const data = state.pivotData;
    if (!data) return null;
    const column = state.columnNameValue;
    const exclusive = data.getExclusiveData(column);
    const items = state.getItems().map(item => ({
      x: exclusive.indexOf(String(item.value)), s: item.selected, nd: item.noData,
    }));
    return {
      name: state.nameInFormula(),
      sourceName: column,
      pivotCacheId: PIVOT_SLICER_CACHE_ID,
      pivotTables: state.names().map(name => ({ tabId, name })),
      items,
      sortOrder: Number(state.customProps.sortState ?? 1),
      showNoDataItems: state.customProps.showNoDataItems !== false,
      showNoDataItemsInLast: state.customProps.showNoDataItemsInLast !== false,
      visuallyNoDataItems: state.customProps.visuallyNoDataItems !== false,
    };
  }
