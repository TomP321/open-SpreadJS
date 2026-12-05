import type { DesignerApi as Designer } from '../designer-api.ts';
import { emitDesignerEvent } from '../designer-registry.ts';
import { confirmFileModified } from './confirm-modified.ts';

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
    try {
      sheet.name('Sheet1');
    } catch {
      /* keep the auto name on a clash */
    }
    sheet.setActiveCell(0, 0);
  } finally {
    d._fileOperation = false;
    d._fileModified = false;
  }
  d.fileMenuOpen = false;
  d.invalidate();
  emitDesignerEvent('FileLoaded', { designer: d, fileName: 'New Workbook' });
}
