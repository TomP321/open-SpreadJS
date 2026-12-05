export const HISTORY_LABELS: Record<string, string> = {
  'Designer.setFontWeight': 'Bold',
  'Designer.setFontStyle': 'Italic',
  'Designer.setUnderline': 'Underline',
  'Designer.mergeCenter': 'Merge Cells',
  'Designer.setFormatter': 'Format Cells',
  // TASK 157 item 8 (`.probe/t157/k87-undo-index.mjs`, 19.2.5 trial): the trial's list rows carry
  // ONE label for the whole Number group — Increase/Decrease Decimal rows read "Format Cells".
  'Designer.increaseDecimal': 'Format Cells',
  'Designer.decreaseDecimal': 'Format Cells',
  'Designer.setBorder': 'Borders',
  'Designer.setWordWrap': 'Wrap Text',
  'Designer.setHAlign': 'Alignment',
  'Designer.setIndent': 'Increase Indent',
  'Designer.formatAsTable': 'Format as Table',
  'Designer.addAndSetStyleByName': 'Cell Styles',
  tableToRange: 'Convert to Range',
  'gc.spread.contextMenu.insertRows': 'Insert Sheet Rows',
  'gc.spread.contextMenu.deleteRows': 'Delete Sheet Rows',
  'gc.spread.contextMenu.insertColumns': 'Insert Sheet Columns',
  'gc.spread.contextMenu.deleteColumns': 'Delete Sheet Columns',
  'Designer.hideRows': 'Hide Rows',
  editCell: 'Edit Cell',
};

/**
 * TASK 157 item 8 (`.probe/t157/k98-undo-final.mjs`, `k99-undo-distinct.mjs`, clicks dispatched on
 * the trial's row elements): the Undo/Redo list shows one row PER stack entry — newest entry on
 * top — labelled with the trial's own caption for that command (the whole Number group reads
 * "Format Cells"), and clicking the row at display depth d walks `d + 1` undo steps.
 */
export function historyLabels(entries: { cmd: string }[]): string[] {
  return entries.map((entry) => HISTORY_LABELS[entry.cmd] ?? entry.cmd);
}
export function historyUndoSteps(
  entries: unknown[],
  entryIndex: number,
): number {
  return entries.length - entryIndex; // display depth d = length-1-index -> d+1 steps
}
