/* TASK 65 dialog openers: the Format Table gallery's "New Table Style..." / "Clear"
 * and the Cell Styles gallery's "Manage Cell States". The dialog bodies live in
 * `dialogs/TableStyleDialogs.tsx` and `dialogs/CellStatesDialogs.tsx`; the template
 * names are the official ones (`TemplateNames.TableStyleDialogTemplate`,
 * `CellStateManagerTemplate`, `NewCellStateTemplate`) so an application can replace
 * them through `Designer.registerTemplate` exactly like the trial's. */
export {
  TABLE_STYLE_TEMPLATE,
  CELL_STATES_TEMPLATE,
  CELL_STATE_TEMPLATE,
  PIVOT_STYLE_TEMPLATE,
} from './designer-custom-styles/templates.ts';
export type {
  TableStyleDraft,
  CellStatesDraft,
  PivotStyleDraft,
} from './designer-custom-styles/drafts.ts';
export {
  showNewTableStyleDialog,
  applyNewTableStyle,
} from './designer-custom-styles/table-style.ts';
export {
  editTableStyleElement,
  clearTableStyleElement,
  tableStyleElementKey,
} from './designer-custom-styles/table-elements.ts';
export { clearTableStyleOfSelection } from './designer-custom-styles/clear-table-style.ts';
export {
  showManageCellStatesDialog,
  removeCellState,
  cellStatesSheet,
} from './designer-custom-styles/cell-states-manager.ts';
export { addCellState } from './designer-custom-styles/cell-state-create.ts';
export {
  editCellStateStyle,
  pickCellStateRange,
} from './designer-custom-styles/cell-state-editor.ts';
export { pivotThemeDraft } from './designer-custom-styles/pivot-style-model.ts';
export {
  showNewPivotTableStyleDialog,
  applyNewPivotStyle,
} from './designer-custom-styles/pivot-style.ts';
export {
  editPivotStyleElement,
  clearPivotStyleElement,
} from './designer-custom-styles/pivot-elements.ts';
export {
  duplicatePivotTheme,
  deletePivotTheme,
  setDefaultPivotTheme,
} from './designer-custom-styles/pivot-gallery.ts';
