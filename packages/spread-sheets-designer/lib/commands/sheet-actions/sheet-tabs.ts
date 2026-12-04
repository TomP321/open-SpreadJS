import type { DesignerApi as Designer } from '../../designer-api.ts';

export function insertSheet(d: Designer): void {
  const wb = d.getWorkbook();
  // Trial behaviour (TASK 75): the ribbon insertSheet command lands the new tab
  // at position 0 and activates it.
  wb.addSheet(0);
  wb.setActiveSheetIndex(0);
}
export function deleteSheet(d: Designer): void {
  const wb = d.getWorkbook();
  if (wb.getSheetCount() <= 1) return;
  wb.removeSheet(wb.getActiveSheetIndex());
}
