import { CommandNames } from '../names-generated.ts';

/* ------------------------------------------------------------- commands --- */

/** Names handled by `executePivotCommand` (routed by designer-commands.ts). */
const pivotCommandNames = new Set<string>([
  CommandNames.InsertPivotTable,
  CommandNames.InsertPivotTableFromDataTable,
  CommandNames.PivotTableFieldList,
  CommandNames.PivotTableRibbonRefresh,
  CommandNames.PivotTableRefresh,
  CommandNames.PivotTableChangeDataSource,
  CommandNames.PivotTableMove,
  CommandNames.PivotTableClearAll,
  CommandNames.PivotTableClearFilters,
  CommandNames.PivotTableFieldSetting,
  CommandNames.PivotTableValueFieldSetting,
  CommandNames.PivotTableName,
  CommandNames.PivotTableActiveField,
  CommandNames.PivotTableOptions,
  CommandNames.PivotTableShowHeaders,
  CommandNames.PivotTableButtons,
  CommandNames.PivotTableExpandField,
  CommandNames.PivotTableCollapseField,
  CommandNames.PivotTableGroupSelection,
  CommandNames.PivotTableUnGroup,
  CommandNames.PivotTableGroupField,
  CommandNames.PivotFilterConnections,
  CommandNames.PivotTableRowHeaders,
  CommandNames.PivotTableColumnHeaders,
  CommandNames.PivotTableBandedRows,
  CommandNames.PivotTableBandedColumns,
  CommandNames.PivotTableStyle,
  CommandNames.PivotTableAutoFitColumn,
  CommandNames.NewPivotTableStyle,
  CommandNames.ClearPivotTableStyle,
  /* TASK 77 (probes 3/9/10-14 in .probe/t77/run/): the Fields, Items & Sets family and the two
   * Options/Report dropdown entries. Every one of them opens a dialog on the trial (List Formulas
   * writes a report sheet instead); the trial registers `pivotTableOptionsSub` as the Options
   * dropdown entry that opens the very same PivotTable Options dialog as `pivotTableOptions`. */
  CommandNames.PivotTableCalculatedField,
  CommandNames.PivotTableCalculatedItem,
  CommandNames.PivotTableSolveOrder,
  CommandNames.PivotTableListFormulas,
  CommandNames.PivotTableOptionsSub,
  CommandNames.PivotTableShowReportFilterPages,
  // Layout dropdown menu items.
  CommandNames.PivotTableSubtotalsNotShow,
  CommandNames.PivotTableSubtotalsAtBottom,
  CommandNames.PivotTableSubtotalsAtTop,
  CommandNames.PivotTableGrandTotalsOffRowColumn,
  CommandNames.PivotTableGrandTotalsOnRowColumn,
  CommandNames.PivotTableGrandTotalsOnRowOnly,
  CommandNames.PivotTableGrandTotalsOnColumnOnly,
  CommandNames.PivotTableReportLayoutShowInCompact,
  CommandNames.PivotTableReportLayoutShowInOutline,
  CommandNames.PivotTableReportLayoutShowInTabular,
  CommandNames.PivotTableReportLayoutRepeatAllItemLabels,
  CommandNames.PivotTableReportLayoutNotRepeatAllItemLabels,
  CommandNames.PivotTableInsertBlankRows,
  CommandNames.PivotTableRemoveBlankRows,
  // Field Setting dialog list items.
  CommandNames.PivotTableSummarizeValuesBySum,
  CommandNames.PivotTableSummarizeValuesByCount,
  CommandNames.PivotTableSummarizeValuesByAverage,
  CommandNames.PivotTableSummarizeValuesByMax,
  CommandNames.PivotTableSummarizeValuesByMin,
  CommandNames.PivotTableSummarizeValuesByProduct,
  // Field-list panel item menu.
  'pivotItemMoveUp',
  'pivotItemMoveDown',
  'pivotItemMoveBeginning',
  'pivotItemMoveEnd',
  'pivotItemToFilter',
  'pivotItemToRows',
  'pivotItemToColumns',
  'pivotItemToValues',
  'pivotItemRemove',
  'pivotItemFieldSettings',
  'pivotItemValueSettings',
]);

export function isPivotCommand(name: string): boolean {
  return pivotCommandNames.has(name);
}
