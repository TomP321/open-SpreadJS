import type { Spec } from "./spec.ts";
import { r, rc } from "./resources.ts";

export const createContextCommandsSpecs = (): Record<string, Spec> => ({
  /* TASK 75 r3: command names the trial's registry exposes for context-menu, panel and
   * dialog-launcher paths. Ours routed them only internally, so `getCommand(name)` was
   * undefined; register them (behaviour routes through designer-commands aliases). */
  contextMenuCopy: { title: rc("contextMenuCopy") },
  contextMenuCut: { title: rc("contextMenuCut") },
  contextMenuPaste: { title: rc("contextMenuPaste") },
  contextMenuUnhideSheet: { title: rc("contextMenuUnhideSheet") },
  insertCopiedCells: { title: rc("insertCopiedCells") },
  insertCutCells: { title: rc("insertCutCells") },
  designerPasteAll: { title: rc("designerPasteAll") },
  designerPasteFormatting: { title: rc("designerPasteFormatting") },
  designerPasteValues: { title: rc("designerPasteValues") },
  columnWidth: { title: rc("columnWidth") },
  rowHeight: { title: rc("rowHeight") },
  defineName: { title: rc("defineName") },
  link: { title: rc("link") },
  editHyperlink: { title: rc("editHyperlink") },
  removeHyperlink: { title: rc("removeHyperlink") },
  /* TASK 77 (probe t77-official-labels.json): the trial's Command Palette lists these commands
   * with the resource text ('Protect Sheet...'), while the Review ribbon uses the separate
   * `cellFormatProtectSheet` name for its caption — the palette title must carry the ellipsis. */
  protectSheet: { title: r("protectSheet") },
  unprotectSheet: { title: rc("unprotectSheet") },
  showTabColor: { title: rc("showTabColor") },
  sort: { title: rc("sort") },
  fileMenuPanel: { title: rc("fileMenuPanel") },
  formulaBarPanel: { title: rc("formulaBarPanel") },
  statusBarPanel: { title: rc("statusBarPanel") },
  "gc.spread.contextMenu.insertRows": { title: rc("contextMenuInsert") },
  "gc.spread.contextMenu.deleteRows": { title: rc("contextMenuDelete") },
  "gc.spread.contextMenu.insertColumns": { title: rc("contextMenuInsert") },
  "gc.spread.contextMenu.deleteColumns": { title: rc("contextMenuDelete") },
  "gc.spread.contextMenu.hideRows": { title: rc("contextMenuHide") },
  "gc.spread.contextMenu.unhideRows": { title: rc("contextMenuUnhide") },
  "gc.spread.contextMenu.hideColumns": { title: rc("contextMenuHide") },
  "gc.spread.contextMenu.unhideColumns": { title: rc("contextMenuUnhide") },
  "gc.spread.contextMenu.clearContents": {
    title: rc("contextMenuClearContents"),
  },
  "gc.spread.contextMenu.insertSheet": { title: rc("contextMenuInsert") },
  "gc.spread.contextMenu.deleteSheet": { title: rc("contextMenuDelete") },
  "gc.spread.contextMenu.hideSheet": { title: rc("contextMenuHide") },
  "gc.spread.contextMenu.filter": { title: rc("contextMenuFilter") },
  "gc.spread.contextMenu.insertComment": {
    title: rc("contextMenuInsertComment"),
  },
  "gc.spread.contextMenu.deleteComment": {
    title: rc("contextMenuDeleteComment"),
  },
  "gc.spread.contextMenu.toggleComment": { title: rc("toggleComment") },
});
