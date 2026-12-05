import type { DesignerApi as Designer } from '../designer-api.ts';
import { emitDesignerEvent } from '../designer-registry.ts';
import { ioWorkbook } from './io-workbook.ts';
import { messageText } from '../resolve.ts';
import { downloadBlob } from './download.ts';
import { reportIoError } from './report-error.ts';

/** Backstage ▸ Save (official: writes a .sjs through the IO add-in's `save`;
 *  flags mirror the Save page checkboxes). */
export async function saveWorkbookFile(
  d: Designer,
  _fileName: string,
  flags: Record<string, unknown> = {},
): Promise<void> {
  const wb = ioWorkbook(d);
  // TASK 128 (probes `.probe/t128-probe15.json`/`.probe/t128-probe25-official.json`): the
  // backstage Save downloads `export.sjs` — the Save page's name field does not reach the
  // download name on the trial either.
  const name = 'export.sjs';
  if (typeof wb.save !== 'function') {
    d.showMessageBox(
      messageText(
        d,
        'pluginMissing',
        '{0} requires a plugin that is not installed.\nInstall the corresponding SpreadJS plugin to use this feature.',
        [messageText(d, 'save', 'Save')],
      ),
      messageText(d, 'save', 'Save'),
      3,
    );
    return;
  }
  emitDesignerEvent('FileLoading', { designer: d, fileName: name });
  const options: Record<string, unknown> = {};
  options.includeStyles = flags.includeStyles !== false;
  options.includeFormulas = flags.includeFormulas !== false;
  for (const key of [
    'includeUnusedNames',
    'saveAsView',
    'includeAutoMergedCells',
    'includeCalcModelCache',
    'saveR1C1Formula',
    'includeBindingSource',
    'includeEmptyRegionCells',
    'includePivotCache',
  ])
    if (flags[key]) options[key] = true;
  try {
    const blob = await new Promise<Blob>((resolve, reject) =>
      wb.save!(resolve, reject, options),
    );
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
