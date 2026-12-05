/**
 * Designer-side PivotTable integration (TASK 47): the shared state helpers the
 * ribbon, the docked field-list panel and the dialogs use to talk to the core
 * `worksheet.pivotTables` API, plus the command routing for the contextual
 * "PivotTable Analyze"/"Design" tabs and the Insert > PivotTable command.
 *
 * Everything here works through the public core contract only
 * (`sheet.pivotTables`, `PivotTable`, `GC.Spread.Pivot.*`); the command ids
 * are the trial's `CommandNames.PivotTable*` strings so user configs keep
 * working.
 */
export type { PivotTable } from './pivot-designer/types.ts';
export type { PivotFieldInfo } from './pivot-designer/types.ts';
export { activePivot } from './pivot-designer/active-pivot.ts';
export { hasActivePivot } from './pivot-designer/active-pivot.ts';
export { allPivots } from './pivot-designer/active-pivot.ts';
export { pivotPanelTable } from './pivot-designer/active-pivot.ts';
export { nextPivotName } from './pivot-designer/active-pivot.ts';
export { columnName } from './pivot-designer/reference-address.ts';
export { columnIndex } from './pivot-designer/reference-address.ts';
export { sheetRef } from './pivot-designer/reference-address.ts';
export { normalizeSourceRef } from './pivot-designer/source-reference.ts';
export { parseLocation } from './pivot-designer/reference-address.ts';
export { defaultSourceRef } from './pivot-designer/source-reference.ts';
export { pivotActiveFieldName } from './pivot-designer/active-field.ts';
export { isPivotCommand } from './pivot-designer/command-names.ts';
export { withPivot } from './pivot-designer/pivot-mutation.ts';
export { executePivotCommand } from './pivot-designer/execute-command.ts';
export { PIVOT_DIALOG_DEFAULTS } from './pivot-designer/create-pivot.ts';
export { createPivot } from './pivot-designer/create-pivot.ts';
export { activatePivotAtPanelDrop } from './pivot-designer/move-pivot.ts';
export { movePivot } from './pivot-designer/move-pivot.ts';
export { validatePivotSource } from './pivot-designer/source-reference.ts';
export { showInsertPivotTable } from './pivot-designer/source-dialogs.ts';
export { showChangeDataSource } from './pivot-designer/source-dialogs.ts';
export { showMovePivotTable } from './pivot-designer/source-dialogs.ts';
export { showPivotTableOptions } from './pivot-designer/source-dialogs.ts';
export { showPivotGrouping } from './pivot-designer/grouping-dialog.ts';
export { applyPivotGrouping } from './pivot-designer/apply-grouping.ts';
export { showPivotFieldSettings } from './pivot-designer/field-settings.ts';
export { showValueFieldSettings } from './pivot-designer/value-field-settings.ts';
export { applyFieldSettings } from './pivot-designer/field-settings.ts';
export { applyValueFieldSettings } from './pivot-designer/value-field-settings.ts';
export { SUBTOTAL_ITEMS } from './pivot-designer/field-settings-items.ts';
export { SHOW_DATA_AS_ITEMS } from './pivot-designer/field-settings-items.ts';
export { pivotCommandEnabled } from './pivot-designer/command-state.ts';
export { pivotCommandState } from './pivot-designer/command-state.ts';
export { pivotsOfSheet } from './pivot-designer/active-pivot.ts';
export { dialogPivot } from './pivot-designer/active-pivot.ts';
export { calcFieldEntries } from './pivot-designer/field-entries.ts';
export { sourceFieldNames } from './pivot-designer/field-entries.ts';
export { pivotFieldNames } from './pivot-designer/field-entries.ts';
export { pivotItemNames } from './pivot-designer/field-entries.ts';
export { applyCalcFieldAdd } from './pivot-designer/calculated-fields.ts';
export { applyCalcFieldModify } from './pivot-designer/calculated-fields.ts';
export { applyCalcFieldDelete } from './pivot-designer/calculated-fields.ts';
export { applyCalcItemAdd } from './pivot-designer/calculated-items.ts';
export { applyCalcItemDelete } from './pivot-designer/calculated-items.ts';
export { solveOrderEntries } from './pivot-designer/solve-order.ts';
export { moveCalcItem } from './pivot-designer/solve-order.ts';
export { listPivotFormulas } from './pivot-designer/list-formulas.ts';
export { showReportFilterPages } from './pivot-designer/calculation-dialogs.ts';
export { showCalculatedField } from './pivot-designer/calculation-dialogs.ts';
export { showCalculatedItem } from './pivot-designer/calculation-dialogs.ts';
export { showCalcItemSolveOrder } from './pivot-designer/calculation-dialogs.ts';
