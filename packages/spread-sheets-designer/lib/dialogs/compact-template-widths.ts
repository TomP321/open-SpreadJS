/** Preferred widths of simple template bodies, in units of the consumer's controlHeight.
 * The modal limits the actual width to the viewport and the fields wrap.
 */
export const compactTemplateWidths: ReadonlyMap<string, number> = new Map([
  ['rowHeightDialogTemplate', 10],
  ['columnWidthDialogTemplate', 10],
  ['defaultRowHeightDialogTemplate', 10],
  ['defaultColumnWidthDialogTemplate', 10],
  ['insertTableDialogTemplate', 12],
  ['GoalSeekDialogTemplate', 14],
  ['GoalSeekStatusDialogTemplate', 14],
  ['protectSheetDialogTemplate', 12],
  ['unprotectSheetDialogTemplate', 10],
  ['confirmPasswordDialogTemplate', 14],
  ['protectWorkbookDialog', 12],
  ['formatCommentDialogTemplate', 14],
]);
