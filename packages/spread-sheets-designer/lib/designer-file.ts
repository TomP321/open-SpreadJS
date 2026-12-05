/* File operations of the Designer (Backstage ▸ New / Open / Save / Import /
 * Export / Print): all of them work on the active workbook through the public
 * model and fire the `FileLoading` / `FileLoaded` designer events. The class
 * methods are thin wrappers around these functions.
 *
 * TASK 108: the backstage pages reproduce the official structure (format list +
 * option flags + action button). Import/Export/Save route through the IO
 * add-in's workbook methods (`open`/`import`/`export`/`save` on the Workbook
 * prototype, installed by `@sheetsmith/spread-sheets-io`) when the add-in is
 * loaded — the same feature detection the trial relies on; PDF export uses
 * `Workbook.savePDF` from the core. Without those methods the pages answer a
 * message box instead of failing silently. */
export { downloadBlob } from './designer-file/download.ts';
export { hasIoPlugin } from './designer-file/io-workbook.ts';
export {
  confirmNewWorkbook,
  newWorkbook,
} from './designer-file/new-workbook.ts';
export { openSpreadJsFile } from './designer-file/open-spreadjs.ts';
export { importWorkbook } from './designer-file/import-workbook.ts';
export { exportWorkbook } from './designer-file/export-workbook.ts';
export { saveWorkbookFile } from './designer-file/save-workbook.ts';
export { openFile } from './designer-file/open-file.ts';
export { saveFile } from './designer-file/save-file.ts';
