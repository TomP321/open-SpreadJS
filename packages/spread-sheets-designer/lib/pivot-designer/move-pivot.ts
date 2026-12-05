import type { DesignerApi as Designer } from '../designer-api.ts';
import type { PivotTable } from './types.ts';
import { activeSheet } from '../commands/base.ts';
import { pivotPanelTable, activePivot } from './active-pivot.ts';
import { parseLocation } from './reference-address.ts';
import { messageText } from '../resolve.ts';

/**
 * TASK 77 (probes t77-item2 / t77-reopen): a field-list drag/drop ACTIVATES the pivot in the
 * trial — the grid selection jumps to the pivot's top-left cell after every successful drop
 * (the follow rule then re-opens a hidden panel while follow mode is armed; with follow disarmed
 * the selection still jumps but the panel stays closed). Runs on the panel's `drop` event after
 * the core panel's own drop handlers (bubbling), so the field update is already applied.
 */
export function activatePivotAtPanelDrop(d: Designer, pivot: PivotTable): void {
  const pos = pivot.position();
  if (!pos) return;
  const wb = d.getWorkbook();
  const sheet = wb.getSheetFromName(pos.sheetName ?? '') ?? activeSheet(d);
  if (wb.getActiveSheet() !== sheet) wb.setActiveSheet(sheet.name());
  sheet.setActiveCell(pos.row, pos.col);
  sheet.setSelection(pos.row, pos.col, 1, 1);
}

/** Move the active pivot per the Move PivotTable dialog payload. */
export function movePivot(
  d: Designer,
  data: { placement: string; location: string },
): void {
  const pivot = pivotPanelTable(d) ?? activePivot(d);
  if (!pivot) return;
  const wb = d.getWorkbook();
  if (data.placement === 'existing') {
    const at = parseLocation(d, data.location);
    /* TASK 109: same trial rule as Create — an unparseable destination is an Error Alert, not a silent no-op. */
    if (!at)
      throw new Error(
        messageText(
          d,
          'destinationNotValid',
          'Destination reference is not valid',
        ),
      );
    const sheet = wb.getSheetFromName(at.sheet) ?? wb.getActiveSheet();
    pivot.position(at.row, at.col, sheet.name());
    wb.setActiveSheet(sheet.name());
  } else {
    wb.addSheet(0);
    const sheetName = wb.getSheet(0).name();
    pivot.position(2, 0, sheetName);
    wb.setActiveSheet(sheetName);
  }
  d._pivotFieldListName = String(pivot.name());
  d.invalidate();
}
