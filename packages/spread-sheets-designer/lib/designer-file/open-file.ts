import type { DesignerApi as Designer } from '../designer-api.ts';
import { emitDesignerEvent } from '../designer-registry.ts';
import { ioWorkbook } from './io-workbook.ts';
import { messageText } from '../resolve.ts';
import { reportIoError } from './report-error.ts';
import { importWorkbook } from './import-workbook.ts';

/** Generic Open entry (kept for the public `Designer.openFile` API and the
 *  older backstage button): routes by extension — .sjs through the add-in,
 *  Excel/CSV through `import`, everything else as reference JSON. */
export async function openFile(d: Designer, file?: File): Promise<void> {
  if (!file) {
    const input = document.createElement('input');
    input.type = 'file';
    // TASK 108: the official Open dialog accepts Excel/CSV workbooks as well as
    // SpreadJS JSON; keep that list so the file picker does not hide valid files.
    input.accept = '.xlsx,.xlsm,.xls,.csv,.ssjson,.sjs,.json,application/json';
    input.onchange = () => {
      const chosen = input.files?.[0];
      if (chosen) void openFile(d, chosen);
    };
    input.click();
    return;
  }
  const lower = file.name.toLowerCase();
  if (/\.sjs$/.test(lower)) return openSpreadJsFileDirect(d, file);
  if (/\.(xlsx|xlsm|xls|xlsb|xltx|xltm)$/.test(lower))
    return importWorkbook(d, 'excel');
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
    emitDesignerEvent('FileLoaded', {
      designer: d,
      fileName: file.name,
      error,
    });
    // A thrown value can be any shape; preserve its optional message lookup without coercing it first.
    d.showMessageBox(
      messageText(d, 'openFailed', 'Cannot open the specified file.\n{0}', [
        String((error as Error)?.message ?? error),
      ]),
      messageText(d, 'open', 'Open'),
      3,
    );
  }
}

async function openSpreadJsFileDirect(d: Designer, file: File): Promise<void> {
  emitDesignerEvent('FileLoading', { designer: d, fileName: file.name });
  const wb = ioWorkbook(d);
  try {
    if (typeof wb.open === 'function') {
      await new Promise<void>((resolve, reject) =>
        wb.open!(
          file,
          () => resolve(),
          (error: unknown) => reject(error),
          {},
        ),
      );
    } else {
      const json = JSON.parse(await file.text());
      await wb.fromJSON(json);
    }
    d.fileMenuOpen = false;
    d.invalidate();
    emitDesignerEvent('FileLoaded', { designer: d, fileName: file.name });
  } catch (error) {
    emitDesignerEvent('FileLoaded', {
      designer: d,
      fileName: file.name,
      error,
    });
    reportIoError(d, 'open', 'Open', error);
  }
}
