import type { DesignerApi as Designer } from '../designer-api.ts';
import { emitDesignerEvent } from '../designer-registry.ts';
import { ioWorkbook } from './io-workbook.ts';
import { pickFile } from './pick-file.ts';
import { confirmFileModified } from './confirm-modified.ts';
import { reportIoError } from './report-error.ts';
import { messageText } from '../resolve.ts';

/** Backstage ▸ Import (official: Excel File / CSV File / reference JSON). */
export async function importWorkbook(
  d: Designer,
  kind: 'excel' | 'csv' | 'json',
  flags: Record<string, unknown> = {},
): Promise<void> {
  let accept: string;
  switch (kind) {
    case 'excel':
      accept = '.xlsx,.xlsm,.xls,.xlsb,.xltx,.xltm';
      break;
    case 'csv':
      accept = '.csv,.txt';
      break;
    default:
      accept = '.json,.ssjson';
  }
  const file = await pickFile(accept);
  if (!file) return;
  if (!(await confirmFileModified(d))) return;
  emitDesignerEvent('FileLoading', { designer: d, fileName: file.name });
  const wb = ioWorkbook(d);
  if (typeof wb.import !== 'function') {
    emitDesignerEvent('FileLoaded', {
      designer: d,
      fileName: file.name,
      error: 'io-missing',
    });
    d.showMessageBox(
      messageText(
        d,
        'pluginMissing',
        '{0} requires a plugin that is not installed.\nInstall the corresponding SpreadJS plugin to use this feature.',
        [messageText(d, 'import', 'Import')],
      ),
      messageText(d, 'import', 'Import'),
      3,
    );
    return;
  }
  let fileType: number;
  switch (kind) {
    case 'excel':
      fileType = 0;
      break;
    case 'csv':
      fileType = 2;
      break;
    default:
      fileType = 1;
  }
  const options: Record<string, unknown> = { fileType };
  for (const key of [
    'incrementalLoad',
    'lazyLoad',
    'calcOnDemand',
    'dynamicReferences',
    'convertSheetTableToDataTable',
    'frozenRowsAsColumnHeaders',
    'frozenColumnsAsRowHeaders',
  ])
    if (flags[key]) options[key] = true;
  options.includeStyles = flags.includeStyles !== false;
  options.includeFormulas = flags.includeFormulas !== false;
  if (flags.includeUnusedStyles) options.includeUnusedStyles = true;
  if (flags.fullCalculation) options.fullRecalc = true;
  if (flags.password) options.password = String(flags.password);
  if (kind === 'csv') {
    if (flags.encoding) options.encoding = String(flags.encoding);
    if (flags.noHeader) options.noHeader = true;
    if (flags.columnDelimiter)
      options.columnDelimiter = String(flags.columnDelimiter);
    if (flags.rowDelimiter) options.rowDelimiter = String(flags.rowDelimiter);
  }
  d._fileOperation = true;
  try {
    await new Promise<void>((resolve, reject) => {
      wb.import!(
        file,
        () => resolve(),
        (error: unknown) => reject(error),
        options,
      );
    });
    d._fileModified = false;
    d.fileMenuOpen = false;
    d.invalidate();
    emitDesignerEvent('FileLoaded', { designer: d, fileName: file.name });
  } catch (error) {
    emitDesignerEvent('FileLoaded', {
      designer: d,
      fileName: file.name,
      error,
    });
    reportIoError(d, 'import', 'Import', error);
  } finally {
    d._fileOperation = false;
  }
}
