/* Dialog openers for the Data / Formulas / Names commands: Insert Table,
 * Hyperlink, Insert Function + Function Arguments, Name Manager + New Name,
 * Data Validation, Sort, Remove Duplicates, Text to Columns, Subtotal,
 * Auto Outline, Circle Invalid Data, Goal Seek and Zoom. The class methods
 * are thin wrappers around these functions. */
export { showInsertTable } from './designer-data-dialogs/table.ts';
export { showHyperlink } from './designer-data-dialogs/hyperlink.ts';
export { showInsertFunction } from './designer-data-dialogs/functions.ts';
export { openFunctionArguments } from './designer-data-dialogs/functions.ts';
export { insertFormula } from './designer-data-dialogs/functions.ts';
export { showNameManager } from './designer-data-dialogs/names.ts';
export { showGoTo } from './designer-data-dialogs/go-to.ts';
export { showGoToSpecial } from './designer-data-dialogs/go-to.ts';
export { showSeries } from './designer-data-dialogs/series.ts';
export { showNewName } from './designer-data-dialogs/names.ts';
export { deleteName } from './designer-data-dialogs/names.ts';
export { confirmDeleteName } from './designer-data-dialogs/names.ts';
export { showDataValidation } from './designer-data-dialogs/validation.ts';
export { showSort } from './designer-data-dialogs/sort.ts';
export { showGroupDialog } from './designer-data-dialogs/outline.ts';
export { showRemoveDuplicates } from './designer-data-dialogs/data-cleanup.ts';
export { showTextToColumns } from './designer-data-dialogs/data-cleanup.ts';
export { showSubtotal } from './designer-data-dialogs/outline.ts';
export { removeSubtotalsNow } from './designer-data-dialogs/outline.ts';
export { showAutoOutline } from './designer-data-dialogs/outline.ts';
export { showCircleInvalidData } from './designer-data-dialogs/validation.ts';
export { showClearInvalidCircles } from './designer-data-dialogs/validation.ts';
export { showGoalSeek } from './designer-data-dialogs/goal-seek.ts';
export { showInsertSlicerDialog } from './designer-data-dialogs/slicer.ts';
export { showZoom } from './designer-data-dialogs/zoom.ts';
