import type { Workbook, Worksheet } from '../core-internals.ts';

/*
 * TASK 157 item 2 (`.probe/t157/k69-tabs-full.mjs`, `k70-tabs-history.mjs`, 19.2.5 trial, real
 * clicks): the sheet-tab menu's structure ops wipe the workbook history — Insert / Delete / Hide
 * leave the stack EMPTY even when a `renameSheet` was recorded before them (the headless
 * `addSheet/removeSheet/visible()` calls do not, k71, so the reset belongs to the Designer ops).
 * These are the three menu actions; the Move-or-Copy and Unhide dialogs reset it in
 * `designer-sheet-dialogs.ts`.
 */
export function insertSheetAt(wb: Workbook, at: number): void {
  wb.addSheet(at);
  wb.setActiveSheetIndex(at);
  wb.undoManager().clear();
}
export function deleteSheetAt(wb: Workbook, at: number): void {
  if (wb.getSheetCount() <= 1) return;
  wb.removeSheet(at);
  wb.undoManager().clear();
}
export function hideSheetOfTab(wb: Workbook, sheet: Worksheet): void {
  if (wb.sheets.filter((s) => s.visible()).length <= 1) return;
  const index = wb.getSheetIndex(sheet.name());
  sheet.visible(false);
  /* Trial (`.probe/t157/k77-hide-activate.mjs`, also k57/k69): the tab menu's Hide — of the ACTIVE
   * or of another sheet — activates the next VISIBLE sheet to the RIGHT of the hidden tab
   * (Base/Calc/Tail, hide Calc -> Tail; hide Tail -> Calc; hide Base (active) -> Calc), falling
   * back to the last visible sheet when nothing is left on that side. */
  const next = wb.sheets.findIndex((s, i) => s.visible() && i > index);
  const lastVisible = wb.sheets.map((s) => !!s.visible()).lastIndexOf(true);
  const fallbackIndex = lastVisible >= 0 ? lastVisible : 0;
  wb.setActiveSheetIndex(next >= 0 ? next : fallbackIndex);
  wb.undoManager().clear();
}
