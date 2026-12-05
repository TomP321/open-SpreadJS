/**
 * TASK 139 (battery `dsn.insertRows`/`dsn.insertColumns`/`dsn.deleteRows`/`dsn.deleteColumns`/
 * `dsn.hideRows`, official `getUndoStack` cmds): the trial names the stack entry of a Designer
 * action with the command the trial itself registers for it — the context-menu command for the
 * row/column structure actions, `Designer.hideRows` for hiding rows. The bridge records those
 * names via `_historyCmd` so `getUndoStack()` reads the same on both sides.
 */
export const officialHistoryLabels: Record<string, string> = {
  insertSheetRows: 'gc.spread.contextMenu.insertRows',
  insertRows: 'gc.spread.contextMenu.insertRows',
  insertSheetColumns: 'gc.spread.contextMenu.insertColumns',
  insertColumns: 'gc.spread.contextMenu.insertColumns',
  deleteSheetRows: 'gc.spread.contextMenu.deleteRows',
  deleteRows: 'gc.spread.contextMenu.deleteRows',
  deleteSheetColumns: 'gc.spread.contextMenu.deleteColumns',
  deleteColumns: 'gc.spread.contextMenu.deleteColumns',
  hideRows: 'Designer.hideRows',
  /* TASK 157 item 8 (`.probe/t157/k34-undo-labels.mjs`, 19.2.5 trial): the trial records the Home
   * formatting commands in `undoManager().getUndoStack()` under these `Designer.*` names — our
   * bridge records `__designerUndoable` and labels the stack entry with the trial name. */
  fontWeight: 'Designer.setFontWeight',
  fontItalic: 'Designer.setFontStyle',
  fontUnderline: 'Designer.setUnderline',
  mergeCenter: 'Designer.mergeCenter',
  unmergeCells: 'Designer.unmergeCells',
  formatPercentage: 'Designer.setFormatter',
  formatComma: 'Designer.setFormatter',
  formatAccountingNumber: 'Designer.setFormatter',
  formatCurrency: 'Designer.setFormatter',
  formatNumber: 'Designer.setFormatter',
  wrapText: 'Designer.setWordWrap',
  leftAlign: 'Designer.setHAlign',
  centerAlign: 'Designer.setHAlign',
  rightAlign: 'Designer.setHAlign',
  generalAlign: 'Designer.setHAlign',
  justifyAlign: 'Designer.setHAlign',
  distributedAlign: 'Designer.setHAlign',
  fillAlign: 'Designer.setHAlign',
  centerContinuousAlign: 'Designer.setHAlign',
  increaseIndent: 'Designer.setIndent',
  decreaseIndent: 'Designer.setIndent',
  increaseDecimal: 'Designer.increaseDecimal',
  decreaseDecimal: 'Designer.decreaseDecimal',
  border: 'Designer.setBorder',
  /* The ribbon split MAIN half dispatches the LEAF command name with the parent as property
   * (TASK 156 split-button fix); the trial labels those entries with the PARENT command name. */
  bottomBorder: 'Designer.setBorder',
  mergeCenterButton: 'Designer.mergeCenter',
  // TASK 157 item 7 (`.probe/t157/dbg17.mjs`): Format as Table and Convert to Range are recorded
  // by the trial as `Designer.formatAsTable` / `tableToRange`.
  applyTable: 'Designer.formatAsTable',
  formatTableListContent: 'Designer.formatAsTable',
  /* TASK 157 item 7 (`.probe/t157/k82-styles-single.mjs`, 19.2.5 trial): applying a Cell Styles
   * gallery tile records `Designer.addAndSetStyleByName` in the workbook undo stack. */
  cellStylesListContent: 'Designer.addAndSetStyleByName',
  convertTableToRange: 'tableToRange',
  /* TASK 157 item 6 (`.probe/t157/k46-link-comment.mjs`, 19.2.5 trial): the Hyperlink dialog's OK
   * and the cell menu's "Remove Hyperlink" record `Designer.setHyperlink` /
   * `Designer.removeHyperlink`, and BOTH are undoable (Ctrl+Z brings the link and its themed
   * `#0563c1` foreColor back). */
  applyHyperlink: 'Designer.setHyperlink',
  removeHyperlinks: 'Designer.removeHyperlink',
  removeHyperlink: 'Designer.removeHyperlink',
  /* TASK 157 item 5 (`.probe/t157/k44/k49/k53` batteries, 19.2.5 trial): the cell menu's comment
   * entries are undoable and carry the trial's core command names; the trial labels the menu
   * insert `gc.spread.contextMenu.insertComment` (k53) and its delete `gc.spread.contextMenu.deleteComment`
   * (k44), while a "New Threaded Comment" menu row records `gc.spread.contextMenu.insertThreadedComment`
   * (k49 pre-B diag). Every comment-text commit (editor Escape/click-away) records `changeComment`. */
  contextMenuInsertComment: 'gc.spread.contextMenu.insertComment',
  contextMenuDeleteComment: 'gc.spread.contextMenu.deleteComment',
  contextMenuInsertThreadedComment:
    'gc.spread.contextMenu.insertThreadedComment',
  removeThreadedComment: 'removeThreadedComment',
  changeComment: 'changeComment',
  /* TASK 157 item 2 (`.probe/t157/k65-tabcolor-single.mjs`): the trial records the tab-color pick
   * in the workbook undo stack as `Designer.setSheetTabColor`. */
  setSheetTabColor: 'Designer.setSheetTabColor',
};
