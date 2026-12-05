import type { DesignerApi as Designer } from '../designer-api.ts';
import { emitDesignerEvent } from '../designer-registry.ts';
import { ioWorkbook } from './io-workbook.ts';
import { pickFile } from './pick-file.ts';
import { confirmFileModified } from './confirm-modified.ts';
import { reportIoError } from './report-error.ts';

/** Backstage ▸ Open ▸ "Open SJS File" (official: .sjs through the IO add-in).
 *  Without the add-in this falls back to reading the file as reference JSON,
 *  which keeps the ssjson workflow working in core-only builds. */
export async function openSpreadJsFile(
  d: Designer,
  flags: Record<string, unknown> = {},
): Promise<void> {
  const file = await pickFile('.sjs,.ssjson,.json');
  if (!file) return;
  if (!(await confirmFileModified(d))) return;
  emitDesignerEvent('FileLoading', { designer: d, fileName: file.name });
  const wb = ioWorkbook(d);
  d._fileOperation = true;
  try {
    if (typeof wb.open === 'function') {
      await new Promise<void>((resolve, reject) => {
        wb.open!(
          file,
          () => resolve(),
          (error: unknown) => reject(error),
          openFlagsToOptions(flags),
        );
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
    emitDesignerEvent('FileLoaded', {
      designer: d,
      fileName: file.name,
      error,
    });
    reportIoError(d, 'open', 'Open', error);
  } finally {
    d._fileOperation = false;
  }
}

/** Maps the backstage Open checkboxes to the IO options object. */
function openFlagsToOptions(
  flags: Record<string, unknown>,
): Record<string, unknown> {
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
