/* Dialog openers for the Home/Editing cell commands: Insert/Delete Cells,
 * Paste Special, Tag / Default Value / Rich Text, Transform Cells, table and
 * cell-template helpers, the Style dialog of the Cell Styles gallery, the
 * Headers Cells dialog and the Format Cells dialog (with its data builder).
 * The class methods are thin wrappers around these functions. */
export { showInsertCellsDialog } from './designer-dialogs/insert-delete.ts';
export { showDeleteCellsDialog } from './designer-dialogs/insert-delete.ts';
export { showPasteSpecial } from './designer-dialogs/paste-special.ts';
export { showCellTagDialog } from './designer-dialogs/tags.ts';
export { showHeaderTag } from './designer-dialogs/tags.ts';
export { showCornerTag } from './designer-dialogs/tags.ts';
export { showDefaultValueDialog } from './designer-dialogs/cell-editing.ts';
export { showRichTextDialog } from './designer-dialogs/cell-editing.ts';
export { showTransformCells } from './designer-dialogs/cell-editing.ts';
export { showConvertTableDialog } from './designer-dialogs/table-template.ts';
export { showCreateCellTemplateDialog } from './designer-dialogs/table-template.ts';
export { showNewCellStyleDialog } from './designer-dialogs/format-cells.ts';
export { startNewCellStyleFormat } from './designer-dialogs/format-cells.ts';
export { finishNewCellStyleFormat } from './designer-dialogs/format-cells.ts';
export { newCellStyleSnapshot } from './designer-dialogs/custom-cell-style.ts';
export { createCustomCellStyle } from './designer-dialogs/custom-cell-style.ts';
export { showHeadersDialog } from './designer-dialogs/headers.ts';
export { showOutlineColumnDialog } from './designer-dialogs/headers.ts';
export { showFormatCells } from './designer-dialogs/format-cells.ts';
export { buildFormatData } from './designer-dialogs/format-data.ts';
