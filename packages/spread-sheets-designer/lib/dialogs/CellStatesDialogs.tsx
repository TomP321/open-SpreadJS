/* Cell States manager (Cell Styles gallery footer) and its Create dialog. Geometry and
 * behaviour follow the running v19 trial measured black-box (docs/STATUS.md, TASK 65):
 *  - "Manage Cell States": 547 x 396 dialog, "Cell State list:" label, the
 *    "Add Cell States"/"Remove Cell State" toolstrip (26 px buttons), a three-column
 *    list (Range 151 px, Style 151 px, State 201 px) and the OK/Cancel footer.
 *  - "Create Cell States": 380 x 268 dialog, a "Select a cell state type" combo
 *    (the eight `CellStatesType` labels), a "Choose Range" fieldset (Range editor +
 *    range-picker button) and a "Set style" fieldset (Preview swatch + Format...).
 *  - Like the trial, both dialogs work on a copy: the sheet's `cellStates` only change
 *    when the manager's OK commits them, through the public `cellStates.clear` +
 *    `cellStates.add` API (`GC.Spread.Sheets.Range`/`Style`/`SheetArea.viewport`). */
export {
  CELL_STATE_TYPES,
  cellStateTypeLabel,
  rangeText,
  parseCellStateRange,
  cellStateRows,
  commitCellStates,
} from './cell-state-model.ts';
export type { CellStateRow } from './cell-state-model.ts';
export { cellStateSwatchCss } from './cell-state-swatch.ts';
export { CellStatesManagerBody } from './CellStatesManagerBody.tsx';
export { CreateCellStateBody } from './CreateCellStateBody.tsx';
