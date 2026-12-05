/**
 * Cell content plumbing for `Worksheet`: text get/set, formulas, array
 * formulas, the recalculation queue, data binding, hyperlinks, table
 * auto-expansion, sheet naming/protection, custom names, dirty bookkeeping
 * and the CellChanged/RowChanged/ColumnChanged emitters. Bodies moved out of
 * `worksheet.ts` unchanged (`this` renamed to the `sheet` parameter; methods
 * whose API returns `this` return the sheet and the class-side delegator
 * casts). `getValue`/`setValue` live here too as `_getValue`/`_setValue`;
 * the class-side methods stay tiny delegators and the cell stores
 * (`sheet.areas` / `CellStore`) are untouched.
 */
export { getText, setText, parseEditText } from './sheet-cells/text.ts';
export { setFormula } from './sheet-cells/set-formula.ts';
export { setArrayFormula } from './sheet-cells/array-formula.ts';
export { _setCalculatedValue } from './sheet-cells/calculated-value.ts';
export {
  queueCalc,
  CALC_QUEUE_BULK_THRESHOLD,
  flushCalc,
} from './sheet-cells/calc-queue.ts';
export { _emitCalcRangeChanges } from './sheet-cells/calc-events.ts';
export { getArray, setArray } from './sheet-cells/array.ts';
export { setDataSource } from './sheet-cells/data-source.ts';
export type { SheetColumnBinding } from './sheet-cells/column-binding.ts';
export {
  boundValue,
  bindColumns,
  loadBinding,
} from './sheet-cells/column-binding.ts';
export { getHyperlink, setHyperlink } from './sheet-cells/hyperlink.ts';
export { _autoExpandTables } from './sheet-cells/expand-table.ts';
export { changed } from './sheet-cells/cell-events.ts';
export { axisInfo, axisChanged } from './sheet-cells/axis-events.ts';
export { name } from './sheet-cells/sheet-name.ts';
export {
  protect,
  unprotect,
  hasPassword,
  _isEditableCell,
  _isSelectableCell,
} from './sheet-cells/protection.ts';
export {
  addCustomName,
  getCustomName,
  removeCustomName,
  clearCustomNames,
} from './sheet-cells/custom-names.ts';
export { clearPendingChanges } from './sheet-cells/dirty.ts';
export { rowFilter } from './sheet-cells/row-filter.ts';
export {
  addNamedStyle,
  getNamedStyle,
  getNamedStyles,
  removeNamedStyle,
} from './sheet-cells/named-styles.ts';
export { _fastValue, _getValue } from './sheet-cells/get-value.ts';
export { _setValue } from './sheet-cells/set-value.ts';
export { markDirty } from './sheet-cells/dirty.ts';
export { _getFormula } from './sheet-cells/formula-text.ts';
export { _tag, _usedRange } from './sheet-cells/area-storage.ts';
export {
  suspendPaint,
  resumePaint,
  isPaintSuspended,
} from './sheet-cells/paint.ts';
export {
  suspendCalcService,
  resumeCalcService,
} from './sheet-cells/calc-service.ts';
export {
  _invalidatingProxy,
  _defaultsProxy,
  _defaultSheetSettings,
} from './sheet-cells/settings.ts';
export { area, cell, ensure, prune } from './sheet-cells/area-storage.ts';
export { a1Cell, getCell, getRange } from './sheet-cells/range.ts';
export { _viewCellStore } from './sheet-cells/area-storage.ts';
export { _arrayFormula } from './sheet-cells/array-formula.ts';
export { getSpan, getSpans } from './sheet-cells/span-query.ts';
export {
  isDirty,
  hasPendingChanges,
  getDirtyCells,
  suspendDirty,
  resumeDirty,
  isDirtySuspended,
} from './sheet-cells/dirty.ts';
export { _flushPaint, _onInvalidate } from './sheet-cells/paint.ts';
export { _resumeWorkbookCalc, recalcAll } from './sheet-cells/calc-service.ts';
export {
  addCustomFunction,
  getCustomFunction,
  removeCustomFunction,
  clearCustomFunctions,
} from './sheet-cells/custom-functions.ts';
export {
  getPrecedents,
  getDependents,
  getFormulaInformation,
} from './sheet-cells/formula-info.ts';
export { invalidateLayout, repaint } from './sheet-cells/paint.ts';
export { _isFreshHyperlink } from './sheet-cells/hyperlink.ts';
export { _setCalcEngine } from './sheet-cells/calc-service.ts';
export {
  _translateFormula,
  _setFormulaText,
} from './sheet-cells/formula-text.ts';
export { getParent, _attach } from './sheet-cells/sheet-name.ts';
