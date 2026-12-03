/* File operations of the Designer (Backstage ▸ New / Open / Save / Import /
 * Export / Print): all of them work on the active workbook through the public
 * model and fire the `FileLoading` / `FileLoaded` designer events. The class
 * methods are thin wrappers around these functions.
 *
 * TASK 108: the backstage pages reproduce the official structure (format list +
 * option flags + action button). Import/Export/Save route through the IO
 * add-in's workbook methods (`open`/`import`/`export`/`save` on the Workbook
 * prototype, installed by `@opensheets/spread-sheets-io`) when the add-in is
 * loaded — the same feature detection the trial relies on; PDF export uses
 * `Workbook.savePDF` from the core. Without those methods the pages answer a
 * message box instead of failing silently. */
import type { DesignerApi as Designer } from './designer-api.ts';
import type { GC } from '@mescius/spread-sheets';
import { emitDesignerEvent } from './designer-registry.ts';
import { messageText } from './resolve.ts';
import { MessageBoxIcon, MessageBoxButtons, MessageBoxResult } from './types.ts';

/** A blob download through a temporary anchor (the only way a browser page can
 *  "save" — the trial's backstage file buttons do exactly this). */
export function downloadBlob(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

/** The workbook view with the IO add-in methods, typed loosely on purpose:
 *  the add-in owns those members and may be absent (feature detection). */
type IoWorkbook = GC.Spread.Sheets.Workbook & {
  open?: (file: Blob, success?: (o?: unknown) => void, error?: (e: unknown) => void, options?: Record<string, unknown>) => void;
  import?: (file: Blob, success?: (o?: unknown) => void, error?: (e: unknown) => void, options?: Record<string, unknown>) => void;
  export?: (success?: (blob: Blob) => void, error?: (e: unknown) => void, options?: Record<string, unknown>) => void;
  save?: (success?: (blob: Blob) => void, error?: (e: unknown) => void, options?: Record<string, unknown>) => void;
  savePDF?: (success: (blob: Blob) => void, error?: (e: unknown) => void, options?: Record<string, unknown>, sheetIndex?: number) => void;
};

function ioWorkbook(d: Designer): IoWorkbook {
  return d.getWorkbook() as unknown as IoWorkbook;
}

/** Opens a native file picker and resolves with the chosen file (null on cancel). */
function pickFile(accept: string): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    // Keep the element reachable in the DOM until it is done (assistive tech and
    // automated tests can only drive inputs that exist on the page).
    input.className = 'gc-designer-file-input';
    input.style.display = 'none';
    document.body.appendChild(input);
    const finish = (file: File | null): void => { input.remove(); resolve(file); };
    input.onchange = () => finish(input.files?.[0] ?? null);
    // A cancelled picker fires no event at all in most browsers; focus-return
    // cleanup keeps the backstage usable (resolve(null)) after the dialog closes.
    window.addEventListener('focus', () => setTimeout(() => { if (!input.files?.length) finish(null); }, 1500), { once: true });
    input.click();
  });
}

function reportIoError(d: Designer, actionKey: string, actionFallback: string, error: unknown): void {
  const message = error && typeof error === 'object' && 'errorMessage' in (error as Record<string, unknown>)
    ? String((error as Record<string, unknown>).errorMessage)
    : String((error as Error | undefined)?.message ?? error);
  d.showMessageBox(messageText(d, 'openFailed', 'Cannot open the specified file.\n{0}', [message]), messageText(d, actionKey, actionFallback), 3);
}

/** True when the IO add-in's workbook methods are available. */
export function hasIoPlugin(d: Designer): boolean {
  const wb = ioWorkbook(d);
  return typeof wb.open === 'function' && typeof wb.import === 'function';
}

/**
 * TASK 128 (trial probe `.probe/t128-probe21.json`): the backstage New / Open / Import ask
 * "Warning: Current file has been modified. Do you want to save your changes?" whenever the
 * workbook changed since the last file operation. Yes first saves the current workbook
 * through the "Save File" dialog (SSJSON), then continues; No continues directly; Cancel
 * aborts and leaves the workbook untouched. Returns false when the operation must abort.
 */
async function confirmFileModified(d: Designer): Promise<boolean> {
  if (!d._fileModified) return true;
  const answer = await new Promise<number>((resolve) => {
    d.showMessageBox(
      messageText(d, 'fileModifiedWarning', 'Warning: Current file has been modified. Do you want to save your changes?'),
      messageText(d, 'designerDialogTitle', 'SpreadJS Designer'),
      MessageBoxIcon.warning,
      (result: number) => resolve(result),
      () => resolve(MessageBoxResult.none),
      MessageBoxButtons.yesNoCancel,
    );
  });
  if (answer === MessageBoxResult.yes) {
    const saved = await d.openSaveFileDialog('json');
    if (saved) await exportWorkbook(d, 'json', { ...saved });
  }
  return answer === MessageBoxResult.yes || answer === MessageBoxResult.no;
}

/** Backstage ▸ New ▸ blank template: confirm first, then reset (TASK 128). */
export async function confirmNewWorkbook(d: Designer): Promise<void> {
  if (!(await confirmFileModified(d))) return;
  newWorkbook(d);
}

export function newWorkbook(d: Designer): void {
  d._fileOperation = true;
  try {
    const wb = d.getWorkbook();
    // TASK 159 (`.probe/t159/w3-new.mjs`, screenshot `.probe/t159/w3-new-official.png`): the
    // trial's New discards the current workbook and shows a fresh DEFAULT one — a single
    // empty sheet named `Sheet1` with default widths/heights, no spans, no formats. We reach
    // the same VISIBLE result in place (the trial destroys the old Workbook object and builds
    // a new one; keeping the instance alive is safer for apps holding the reference).
    // Add first, then drop the old sheets, so the workbook never sits at zero sheets.
    wb.addSheet(wb.getSheetCount());
    const sheet = wb.getSheet(wb.getSheetCount() - 1);
    while (wb.getSheetCount() > 1) wb.removeSheet(0);
    try { sheet.name('Sheet1'); } catch { /* keep the auto name on a clash */ }
    sheet.setActiveCell(0, 0);
  } finally {
    d._fileOperation = false;
    d._fileModified = false;
  }
  d.fileMenuOpen = false;
  d.invalidate();
  emitDesignerEvent('FileLoaded', { designer: d, fileName: 'New Workbook' });
}

/** Backstage ▸ Open ▸ "Open SJS File" (official: .sjs through the IO add-in).
 *  Without the add-in this falls back to reading the file as SpreadJS JSON,
 *  which keeps the ssjson workflow working in core-only builds. */
export async function openSpreadJsFile(d: Designer, flags: Record<string, unknown> = {}): Promise<void> {
  const file = await pickFile('.sjs,.ssjson,.json');
  if (!file) return;
  if (!(await confirmFileModified(d))) return;
  emitDesignerEvent('FileLoading', { designer: d, fileName: file.name });
  const wb = ioWorkbook(d);
  d._fileOperation = true;
  try {
    if (typeof wb.open === 'function') {
      await new Promise<void>((resolve, reject) => {
        wb.open!(file, () => resolve(), (error: unknown) => reject(error), openFlagsToOptions(flags));
      });
    } else {
      const json = JSON.parse(await file.text());
      await wb.fromJSON(json);
    }
    d._fileModified = false;
    d.fileMenuOpen = false;
    d.invalidate();
    emitDesignerEvent('FileLoaded', { designer: d, fileName: file.name });
  } catch (error) {
    emitDesignerEvent('FileLoaded', { designer: d, fileName: file.name, error });
    reportIoError(d, 'open', 'Open', error);
  } finally {
    d._fileOperation = false;
  }
}

/** Maps the backstage Open checkboxes to the IO options object. */
function openFlagsToOptions(flags: Record<string, unknown>): Record<string, unknown> {
  const o: Record<string, unknown> = {};
  if (flags.incrementalLoading) o.incrementalLoad = true;
  if (flags.lazyLoad) o.lazyLoad = true;
  o.includeStyles = flags.includeStyles !== false;
  o.includeFormulas = flags.includeFormulas !== false;
  if (flags.fullCalculation) o.fullRecalc = true;
  if (flags.includeUnusedStyles) o.includeUnusedStyles = true;
  if (flags.incrementalCalculation) o.incrementalCalculation = true;
  if (flags.calcOnDemand) o.calcOnDemand = true;
  if (flags.dynamicReferences) o.dynamicReferences = true;
  return o;
}

/** Backstage ▸ Import (official: Excel File / CSV File / SpreadJS JSON). */
export async function importWorkbook(d: Designer, kind: 'excel' | 'csv' | 'json', flags: Record<string, unknown> = {}): Promise<void> {
  const accept = kind === 'excel' ? '.xlsx,.xlsm,.xls,.xlsb,.xltx,.xltm' : kind === 'csv' ? '.csv,.txt' : '.json,.ssjson';
  const file = await pickFile(accept);
  if (!file) return;
  if (!(await confirmFileModified(d))) return;
  emitDesignerEvent('FileLoading', { designer: d, fileName: file.name });
  const wb = ioWorkbook(d);
  if (typeof wb.import !== 'function') {
    emitDesignerEvent('FileLoaded', { designer: d, fileName: file.name, error: 'io-missing' });
    d.showMessageBox(messageText(d, 'pluginMissing', '{0} requires a plugin that is not installed.\nInstall the corresponding SpreadJS plugin to use this feature.', [messageText(d, 'import', 'Import')]), messageText(d, 'import', 'Import'), 3);
    return;
  }
  const options: Record<string, unknown> = { fileType: kind === 'excel' ? 0 : kind === 'csv' ? 2 : 1 };
  for (const key of ['incrementalLoad', 'lazyLoad', 'calcOnDemand', 'dynamicReferences', 'convertSheetTableToDataTable', 'frozenRowsAsColumnHeaders', 'frozenColumnsAsRowHeaders']) if (flags[key]) options[key] = true;
  options.includeStyles = flags.includeStyles !== false;
  options.includeFormulas = flags.includeFormulas !== false;
  if (flags.includeUnusedStyles) options.includeUnusedStyles = true;
  if (flags.fullCalculation) options.fullRecalc = true;
  if (flags.password) options.password = String(flags.password);
  if (kind === 'csv') {
    if (flags.encoding) options.encoding = String(flags.encoding);
    if (flags.noHeader) options.noHeader = true;
    if (flags.columnDelimiter) options.columnDelimiter = String(flags.columnDelimiter);
    if (flags.rowDelimiter) options.rowDelimiter = String(flags.rowDelimiter);
  }
  d._fileOperation = true;
  try {
    await new Promise<void>((resolve, reject) => {
      wb.import!(file, () => resolve(), (error: unknown) => reject(error), options);
    });
    d._fileModified = false;
    d.fileMenuOpen = false;
    d.invalidate();
    emitDesignerEvent('FileLoaded', { designer: d, fileName: file.name });
  } catch (error) {
    emitDesignerEvent('FileLoaded', { designer: d, fileName: file.name, error });
    reportIoError(d, 'import', 'Import', error);
  } finally {
    d._fileOperation = false;
  }
}

/** Backstage ▸ Export (official: Excel / CSV / PDF / SpreadJS JSON). */
export async function exportWorkbook(
  d: Designer,
  kind: 'excel' | 'csv' | 'pdf' | 'json' | 'javascript',
  flags: Record<string, unknown> = {},
): Promise<void> {
  const wb = ioWorkbook(d);
  const name = String(flags.fileName || 'export');
  if (kind === 'pdf') {
    if (typeof wb.savePDF !== 'function') {
      d.showMessageBox(messageText(d, 'pluginMissing', '{0} requires a plugin that is not installed.\nInstall the corresponding SpreadJS plugin to use this feature.', [messageText(d, 'export', 'Export')]), messageText(d, 'export', 'Export'), 3);
      return;
    }
    const options: Record<string, unknown> = {};
    if (flags.title) options.title = String(flags.title);
    if (flags.author) options.author = String(flags.author);
    if (flags.subject) options.subject = String(flags.subject);
    if (flags.keywords) options.keywords = String(flags.keywords);
    const sheetValue = flags.sheet === undefined || flags.sheet === '' || flags.sheet === 'all' ? undefined : Number(flags.sheet);
    try {
      const blob = await new Promise<Blob>((resolve, reject) => wb.savePDF!(resolve, reject, options, sheetValue));
      downloadBlob(blob, `${name}.pdf`);
      d.fileMenuOpen = false;
      d.invalidate();
    } catch (error) {
      reportIoError(d, 'export', 'Export', error);
    }
    return;
  }
  if (kind === 'json' && typeof wb.export !== 'function') {
    // Core-only fallback: the workbook JSON is always available.
    downloadBlob(new Blob([JSON.stringify(wb.toJSON(), null, 2)], { type: 'application/json' }), `${name}.ssjson`);
    d.fileMenuOpen = false;
    d.invalidate();
    return;
  }
  if (kind === 'javascript' && typeof wb.export !== 'function') {
    downloadBlob(new Blob([`var workbook = ${JSON.stringify(wb.toJSON(), null, 2)};\n`], { type: 'text/javascript' }), `${name}.js`);
    d.fileMenuOpen = false;
    d.invalidate();
    return;
  }
  if (typeof wb.export !== 'function') {
    d.showMessageBox(messageText(d, 'pluginMissing', '{0} requires a plugin that is not installed.\nInstall the corresponding SpreadJS plugin to use this feature.', [messageText(d, 'export', 'Export')]), messageText(d, 'export', 'Export'), 3);
    return;
  }
  const options: Record<string, unknown> = { fileType: kind === 'excel' ? 0 : kind === 'json' ? 1 : 2 };
  options.includeStyles = flags.includeStyles !== false;
  options.includeFormulas = flags.includeFormulas !== false;
  for (const key of ['includeUnusedNames', 'saveAsView', 'includeBindingSource', 'includeEmptyRegionCells', 'includeAutoMergedCells', 'includeLosslessEditing', 'rowHeadersAsFrozenColumns', 'columnHeadersAsFrozenRows']) if (flags[key]) options[key] = true;
  // TASK 128: the Save File dialog's File Type combo drives `excelFileType`
  // (XLSX / XLTX / XLSM / XLTM — the official option of the same name).
  if (kind === 'excel' && flags.excelFileType) options.excelFileType = String(flags.excelFileType);
  if (kind === 'csv') {
    const range: Record<string, number> = {};
    for (const key of ['sheetIndex', 'row', 'column', 'rowCount', 'colCount', 'columnCount']) if (flags[key] !== undefined && String(flags[key]) !== '') range[key] = Number(flags[key]);
    if ('columnCount' in range) { range.colCount = range.columnCount; delete range.columnCount; }
    if (Object.keys(range).length) options.range = range;
    if (flags.rowDelimiter !== undefined && String(flags.rowDelimiter) !== '') options.rowDelimiter = String(flags.rowDelimiter);
    if (flags.columnDelimiter !== undefined && String(flags.columnDelimiter) !== '') options.columnDelimiter = String(flags.columnDelimiter);
  }
  try {
    let blob = await new Promise<Blob>((resolve, reject) => wb.export!(resolve, reject, options));
    // TASK 128 (`.probe/t128-probe25-official.json` vs `.probe/t128-probe24.json`): the
    // backstage CSV download is the API CSV export prefixed with a UTF-8 BOM.
    if (kind === 'csv') blob = new Blob(['\uFEFF', blob], { type: blob.type });
    const suffix = kind === 'excel' ? String(flags.excelFileType || 'XLSX').toLowerCase() : kind === 'csv' ? 'csv' : 'ssjson';
    downloadBlob(blob, `${name}.${suffix}`);
    d.fileMenuOpen = false;
    d.invalidate();
  } catch (error) {
    reportIoError(d, 'export', 'Export', error);
  }
}

/** Backstage ▸ Save (official: writes a .sjs through the IO add-in's `save`;
 *  flags mirror the Save page checkboxes). */
export async function saveWorkbookFile(d: Designer, _fileName: string, flags: Record<string, unknown> = {}): Promise<void> {
  const wb = ioWorkbook(d);
  // TASK 128 (probes `.probe/t128-probe15.json`/`.probe/t128-probe25-official.json`): the
  // backstage Save downloads `export.sjs` — the Save page's name field does not reach the
  // download name on the trial either.
  const name = 'export.sjs';
  if (typeof wb.save !== 'function') {
    d.showMessageBox(messageText(d, 'pluginMissing', '{0} requires a plugin that is not installed.\nInstall the corresponding SpreadJS plugin to use this feature.', [messageText(d, 'save', 'Save')]), messageText(d, 'save', 'Save'), 3);
    return;
  }
  emitDesignerEvent('FileLoading', { designer: d, fileName: name });
  const options: Record<string, unknown> = {};
  options.includeStyles = flags.includeStyles !== false;
  options.includeFormulas = flags.includeFormulas !== false;
  for (const key of ['includeUnusedNames', 'saveAsView', 'includeAutoMergedCells', 'includeCalcModelCache', 'saveR1C1Formula', 'includeBindingSource', 'includeEmptyRegionCells', 'includePivotCache']) if (flags[key]) options[key] = true;
  try {
    const blob = await new Promise<Blob>((resolve, reject) => wb.save!(resolve, reject, options));
    downloadBlob(blob, name);
    d._fileModified = false;
    d.fileMenuOpen = false;
    d.invalidate();
    emitDesignerEvent('FileLoaded', { designer: d, fileName: name });
  } catch (error) {
    emitDesignerEvent('FileLoaded', { designer: d, fileName: name, error });
    reportIoError(d, 'save', 'Save', error);
  }
}

/** Generic Open entry (kept for the public `Designer.openFile` API and the
 *  older backstage button): routes by extension — .sjs through the add-in,
 *  Excel/CSV through `import`, everything else as SpreadJS JSON. */
export async function openFile(d: Designer, file?: File): Promise<void> {
  if (!file) {
    const input = document.createElement('input');
    input.type = 'file';
    // TASK 108: the official Open dialog accepts Excel/CSV workbooks as well as
    // SpreadJS JSON; keep that list so the file picker does not hide valid files.
    input.accept = '.xlsx,.xlsm,.xls,.csv,.ssjson,.sjs,.json,application/json';
    input.onchange = () => { const chosen = input.files?.[0]; if (chosen) void openFile(d, chosen); };
    input.click();
    return;
  }
  const lower = file.name.toLowerCase();
  if (/\.sjs$/.test(lower)) return openSpreadJsFileDirect(d, file);
  if (/\.(xlsx|xlsm|xls|xlsb|xltx|xltm)$/.test(lower)) return importWorkbook(d, 'excel');
  if (/\.csv$/.test(lower)) return importWorkbook(d, 'csv');
  emitDesignerEvent('FileLoading', { designer: d, fileName: file.name });
  try {
    const text = await file.text();
    const json = JSON.parse(text);
    await d.getWorkbook().fromJSON(json);
    d.fileMenuOpen = false;
    d.invalidate();
    emitDesignerEvent('FileLoaded', { designer: d, fileName: file.name });
  } catch (error) {
    emitDesignerEvent('FileLoaded', { designer: d, fileName: file.name, error });
    d.showMessageBox(messageText(d, 'openFailed', 'Cannot open the specified file.\n{0}', [String((error as Error)?.message ?? error)]), messageText(d, 'open', 'Open'), 3);
  }
}

async function openSpreadJsFileDirect(d: Designer, file: File): Promise<void> {
  emitDesignerEvent('FileLoading', { designer: d, fileName: file.name });
  const wb = ioWorkbook(d);
  try {
    if (typeof wb.open === 'function') {
      await new Promise<void>((resolve, reject) => wb.open!(file, () => resolve(), (error: unknown) => reject(error), {}));
    } else {
      const json = JSON.parse(await file.text());
      await wb.fromJSON(json);
    }
    d.fileMenuOpen = false;
    d.invalidate();
    emitDesignerEvent('FileLoaded', { designer: d, fileName: file.name });
  } catch (error) {
    emitDesignerEvent('FileLoaded', { designer: d, fileName: file.name, error });
    reportIoError(d, 'open', 'Open', error);
  }
}

export function saveFile(d: Designer, asNew = false): void {
  const json = JSON.stringify(d.getWorkbook().toJSON(), null, 2);
  const name = `workbook${asNew ? '-copy' : ''}.ssjson`;
  downloadBlob(new Blob([json], { type: 'application/json' }), name);
  d.fileMenuOpen = false;
  d.invalidate();
  emitDesignerEvent('FileLoaded', { designer: d, fileName: name });
}
