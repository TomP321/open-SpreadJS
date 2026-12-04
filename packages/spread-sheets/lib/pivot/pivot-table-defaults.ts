import type { IPivotTableOption } from './types.ts';
import { GrandTotalPosition, SubtotalsPosition } from './types.ts';
export const DEFAULT_OPTIONS: IPivotTableOption = {
  allowMultipleFiltersPerField: false,
  fillDownLabels: false,
  insertBlankLineAfterEachItem: false,
  grandTotalPosition: GrandTotalPosition.both,
  subtotalsPosition: SubtotalsPosition.bottom,
  displayFieldsInPageFilterArea: 0,
  reportFilterFieldsPerColumn: 0,
  bandRows: false,
  bandColumns: false,
  showRowHeader: true,
  showColumnHeader: true,
  showDrill: true,
  showMissing: true,
  rowLabelIndent: 1,
  showFilter: true,
  showToolTip: true,
  mergeItem: false,
  isShowErrorValue: false,
  showHeaders: true,
  calcItemAggregation: 0,
  enableDataValueEditing: false,
  hideValuesRow: true,
};

export const GRAND_TOTAL_CAPTION = 'Grand Total';

export const ROW_LABELS_CAPTION = 'Row Labels';

export const COLUMN_LABELS_CAPTION = 'Column Labels';

export const VALUES_CAPTION = 'Values';

/** The trial writes the bare word; the paint layer draws the parentheses. */
export const ALL_CAPTION = 'All';
