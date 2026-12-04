/* Dialog openers for sheet-level commands: Protect Sheet / Workbook (and the
 * Unprotect dialogs), Focus Cell toggles, Zoom-to-selection, Move or Copy
 * Sheet, Unhide Sheet, Row Height / Column Width and the Spread / Sheet
 * Settings dialogs with their companion managers. The class methods are thin
 * wrappers around these functions. */
export { showProtectSheet } from './designer-sheet-dialogs/protect-sheet.ts';
export { showConfirmPassword } from './designer-sheet-dialogs/protect-sheet.ts';
export { unprotectSheetWithoutPrompt } from './designer-sheet-dialogs/unprotect-sheet.ts';
export { showUnprotectSheet } from './designer-sheet-dialogs/unprotect-sheet.ts';
export { showProtectWorkbook } from './designer-sheet-dialogs/protect-workbook.ts';
export { clearSelectionCellType } from './designer-sheet-dialogs/cell-types.ts';
export { applySelectionCellType } from './designer-sheet-dialogs/cell-types.ts';
export { clearSelectionCellDropdown } from './designer-sheet-dialogs/cell-types.ts';
export { toggleFocusCell } from './designer-sheet-dialogs/focus-zoom.ts';
export { applyFocusCellColor } from './designer-sheet-dialogs/focus-zoom.ts';
export { zoomToSelection } from './designer-sheet-dialogs/focus-zoom.ts';
export { showMoveOrCopySheet } from './designer-sheet-dialogs/sheet-lifecycle.ts';
export { showUnhideSheet } from './designer-sheet-dialogs/sheet-lifecycle.ts';
export { showDimensionDialog } from './designer-sheet-dialogs/dimensions.ts';
export { showDefaultDimensionDialog } from './designer-sheet-dialogs/dimensions.ts';
export { showSettings } from './designer-sheet-dialogs/settings.ts';
export { showSheetSettings } from './designer-sheet-dialogs/settings.ts';
export { showBuiltInFileIcons } from './designer-sheet-dialogs/settings.ts';
export { showTabStyleSettings } from './designer-sheet-dialogs/settings.ts';
export { showFormatComment } from './designer-sheet-dialogs/comment-background.ts';
export { pickWorksheetBackground } from './designer-sheet-dialogs/comment-background.ts';
export { ensureStructureEditable } from './designer-sheet-dialogs/protect-workbook.ts';
export { installProtectedCellAlert } from './designer-sheet-dialogs/alerts.ts';
export { installTabRenameAlert } from './designer-sheet-dialogs/alerts.ts';
