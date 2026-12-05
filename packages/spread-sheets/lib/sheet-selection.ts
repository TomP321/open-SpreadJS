/**
 * Selection state of `Worksheet`: the selection ranges and active cell
 * (with SelectionChanging/Changed/Leave/Enter events) plus the pending
 * copy/cut clipboard state. Bodies moved out of `worksheet.ts` unchanged
 * (`this` renamed to the `sheet` parameter).
 */
export { _expandSelectionToSpans } from './sheet-selection/merged-spans.ts';
export { setSelection } from './sheet-selection/set-selection.ts';
export { updateSelections } from './sheet-selection/update-selections.ts';
export { announceSelectionPresence } from './sheet-selection/presence.ts';
export { setActiveCell } from './sheet-selection/active-cell.ts';
export {
  _setUserSelections,
  moveUserActiveCell,
} from './sheet-selection/user-selection.ts';
export {
  _clipboardMode,
  _clipboardSource,
} from './sheet-selection/clipboard.ts';
export {
  getSelections,
  addSelection,
  clearSelection,
  getActiveRowIndex,
  getActiveColumnIndex,
} from './sheet-selection/selection-accessors.ts';
