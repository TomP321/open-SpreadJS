import { GC } from '../../generated/enums.ts';
import { DEFAULT_SLICER_STYLE } from './state.ts';
import type { JsonRecord } from '../../serialization.ts';

const SortState = GC.Spread.Sheets.SortState;

export function slicerDefaults(columnName: string): JsonRecord {
  return {
      type: 'table',
      captionName: columnName,
      disableResizingAndMoving: false,
      showHeader: true,
      multiSelect: false,
      itemHeight: 21,
      columnCount: 1,
      sortState: SortState.ascending,
      showNoDataItems: true,
      showNoDataItemsInLast: true,
      visuallyNoDataItems: true,
      style: DEFAULT_SLICER_STYLE,
      alt: '',
      canPrint: true,
    };
}
