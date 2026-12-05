import type { DesignerApi as Designer } from '../designer-api.ts';
import { ioWorkbook } from './io-workbook.ts';
import { downloadBlob } from './download.ts';
import { reportIoError } from './report-error.ts';
import { messageText } from '../resolve.ts';

/** Backstage ▸ Export (official: Excel / CSV / PDF / reference JSON). */
export async function exportWorkbook(
  d: Designer,
  kind: 'excel' | 'csv' | 'pdf' | 'json' | 'javascript',
  flags: Record<string, unknown> = {},
): Promise<void> {
  const wb = ioWorkbook(d);
  const name = String(flags.fileName || 'export');
  if (kind === 'pdf') {
    if (typeof wb.savePDF !== 'function') {
      d.showMessageBox(
        messageText(
          d,
          'pluginMissing',
          '{0} requires a plugin that is not installed.\nInstall the corresponding SpreadJS plugin to use this feature.',
          [messageText(d, 'export', 'Export')],
        ),
        messageText(d, 'export', 'Export'),
        3,
      );
      return;
    }
    const options: Record<string, unknown> = {};
    if (flags.title) options.title = String(flags.title);
    if (flags.author) options.author = String(flags.author);
    if (flags.subject) options.subject = String(flags.subject);
    if (flags.keywords) options.keywords = String(flags.keywords);
    const sheetValue =
      flags.sheet === undefined || flags.sheet === '' || flags.sheet === 'all'
        ? undefined
        : Number(flags.sheet);
    try {
      const blob = await new Promise<Blob>((resolve, reject) =>
        wb.savePDF!(resolve, reject, options, sheetValue),
      );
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
    downloadBlob(
      new Blob([JSON.stringify(wb.toJSON(), null, 2)], {
        type: 'application/json',
      }),
      `${name}.ssjson`,
    );
    d.fileMenuOpen = false;
    d.invalidate();
    return;
  }
  if (kind === 'javascript' && typeof wb.export !== 'function') {
    downloadBlob(
      new Blob([`var workbook = ${JSON.stringify(wb.toJSON(), null, 2)};\n`], {
        type: 'text/javascript',
      }),
      `${name}.js`,
    );
    d.fileMenuOpen = false;
    d.invalidate();
    return;
  }
  if (typeof wb.export !== 'function') {
    d.showMessageBox(
      messageText(
        d,
        'pluginMissing',
        '{0} requires a plugin that is not installed.\nInstall the corresponding SpreadJS plugin to use this feature.',
        [messageText(d, 'export', 'Export')],
      ),
      messageText(d, 'export', 'Export'),
      3,
    );
    return;
  }
  let fileType: number;
  switch (kind) {
    case 'excel':
      fileType = 0;
      break;
    case 'json':
      fileType = 1;
      break;
    default:
      fileType = 2;
  }
  const options: Record<string, unknown> = { fileType };
  options.includeStyles = flags.includeStyles !== false;
  options.includeFormulas = flags.includeFormulas !== false;
  for (const key of [
    'includeUnusedNames',
    'saveAsView',
    'includeBindingSource',
    'includeEmptyRegionCells',
    'includeAutoMergedCells',
    'includeLosslessEditing',
    'rowHeadersAsFrozenColumns',
    'columnHeadersAsFrozenRows',
  ])
    if (flags[key]) options[key] = true;
  // TASK 128: the Save File dialog's File Type combo drives `excelFileType`
  // (XLSX / XLTX / XLSM / XLTM — the official option of the same name).
  if (kind === 'excel' && flags.excelFileType)
    options.excelFileType = String(flags.excelFileType);
  if (kind === 'csv') {
    const range: Record<string, number> = {};
    for (const key of [
      'sheetIndex',
      'row',
      'column',
      'rowCount',
      'colCount',
      'columnCount',
    ])
      if (flags[key] !== undefined && String(flags[key]) !== '')
        range[key] = Number(flags[key]);
    if ('columnCount' in range) {
      range.colCount = range.columnCount;
      delete range.columnCount;
    }
    if (Object.keys(range).length) options.range = range;
    if (flags.rowDelimiter !== undefined && String(flags.rowDelimiter) !== '')
      options.rowDelimiter = String(flags.rowDelimiter);
    if (
      flags.columnDelimiter !== undefined &&
      String(flags.columnDelimiter) !== ''
    )
      options.columnDelimiter = String(flags.columnDelimiter);
  }
  try {
    let blob = await new Promise<Blob>((resolve, reject) =>
      wb.export!(resolve, reject, options),
    );
    // TASK 128 (`.probe/t128-probe25-official.json` vs `.probe/t128-probe24.json`): the
    // backstage CSV download is the API CSV export prefixed with a UTF-8 BOM.
    if (kind === 'csv') blob = new Blob(['\uFEFF', blob], { type: blob.type });
    let suffix: string;
    switch (kind) {
      case 'excel':
        suffix = String(flags.excelFileType || 'XLSX').toLowerCase();
        break;
      case 'csv':
        suffix = 'csv';
        break;
      default:
        suffix = 'ssjson';
    }
    downloadBlob(blob, `${name}.${suffix}`);
    d.fileMenuOpen = false;
    d.invalidate();
  } catch (error) {
    reportIoError(d, 'export', 'Export', error);
  }
}
