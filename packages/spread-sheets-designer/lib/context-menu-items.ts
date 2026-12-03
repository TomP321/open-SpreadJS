/**
 * Data source for the Designer's context menus. Reproduces the reference
 * product's entries, order, submenu flags and disabled state per work area
 * (entries collected black-box in .probe/t6/OFFICIAL-MENUS.md).
 */
import type { DesignerApi as Designer } from './designer-api.ts';
import type { Table, Workbook, Worksheet } from './core-internals.ts';
import { chartInternals, internals, pivotTablesOf } from './core-internals.ts';
import { resolveText } from './resolve.ts';
import { designerMenuDefaultText } from './context-menu-registry.ts';
/** TASK 87: resource placeholder for a context-menu label (`contextMenu.<key>` subtree). */
const cm = (key: string): string => `\${res.contextMenu.${key}}`;

/** TASK 87: menu labels that exist in the resource tree follow the loaded language package. */
const res = (d: Designer, key: string, fallback: string): string => resolveText(`\${res.contextMenu.${key}}`, d.resources) || fallback;

export interface ContextSubItem { id?: string; label: string; disabled?: boolean; icon?: string; action: () => void; /** TASK 156: name of this row in the public `spread.contextMenu.menuData`. */ menuName?: string }
export interface ContextItem {
  id: string;
  label: string;
  disabled?: boolean;
  icon?: string;
  separator?: boolean;
  shortcut?: string;
  action?: () => void;
  submenu?: ContextSubItem[];
  /** Present on the "Paste Options:" icon row (rendered as 6 icon buttons). */
  pasteRow?: { id: string; icon: string; title: string; action: () => void; menuName?: string }[];
  /**
   * TASK 156 item 5: identity of this row in the public `spread.contextMenu.menuData` (the names
   * the reference Designer registers there). `applyMenuData` consults menuData: a removed entry
   * hides the row, `text` renames it, `disable` greys it out — exactly what the trial does.
   */
  menuName?: string;
}
export interface ContextMenuState { kind: 'cell' | 'row' | 'col' | 'corner' | 'tab' | 'shape' | 'chart'; row: number; col: number; objectName?: string; tabIndex?: number }

interface TableRef { table: Table; range: { row: number; col: number; rowCount: number; colCount: number } }

/** One entry of the public `spread.contextMenu.menuData`, as far as the Designer reads it. */
interface MenuDataEntry { name?: string; text?: string; disable?: boolean; subMenu?: MenuDataEntry[] }

/**
 * TASK 156 item 5 (measured on the trial, .probe/t156/md2.mjs): the reference Designer's context
 * menu IS `spread.contextMenu.menuData` — renaming an entry (`text`), greying it (`disable`) or
 * removing it from the array is honoured on the next right-click. `visible:false` is ignored by
 * the trial. Unknown pushed entries make the trial crash (its own bug), so additions stay ignored.
 * An entry whose `text` still equals the registry default does NOT override the label, so the
 * loaded language package keeps working (same rule the core renderer applies via `menuText`).
 */
export function applyMenuData(d: Designer, items: ContextItem[]): ContextItem[] {
  const menu = d.getWorkbook() as unknown as { contextMenu?: { menuData?: MenuDataEntry[] } };
  const data = menu.contextMenu?.menuData;
  if (!Array.isArray(data)) return items;
  const find = (name: string | undefined): MenuDataEntry | undefined => {
    if (!name) return undefined;
    for (const entry of data) {
      if (entry.name === name) return entry;
      const sub = entry.subMenu?.find((s) => s.name === name);
      if (sub) return sub;
    }
    return undefined;
  };
  const patch = (menuName: string | undefined, label: string, disabled: boolean | undefined): { label: string; disabled: boolean } | null => {
    const entry = find(menuName);
    if (menuName && !entry) return null; // entry removed from menuData → row gone (trial behaviour)
    if (!entry) return { label, disabled: !!disabled };
    const text = typeof entry.text === 'string' && entry.text !== designerMenuDefaultText(menuName ?? '') ? entry.text : label;
    return { label: text, disabled: !!disabled || !!entry.disable };
  };
  const out: ContextItem[] = [];
  for (const item of items) {
    const top = patch(item.menuName, item.label, item.disabled);
    if (!top) continue;
    const next: ContextItem = { ...item, label: top.label, disabled: top.disabled };
    if (next.submenu) {
      const subs: ContextSubItem[] = [];
      for (const sub of next.submenu) {
        const patched = patch(sub.menuName, sub.label, sub.disabled);
        if (patched) subs.push({ ...sub, label: patched.label, disabled: patched.disabled });
      }
      next.submenu = subs;
    }
    if (next.pasteRow) {
      const buttons: NonNullable<ContextItem['pasteRow']> = [];
      for (const button of next.pasteRow) {
        const patched = patch(button.menuName, button.title, false);
        if (patched) buttons.push({ ...button, title: patched.label });
      }
      next.pasteRow = buttons;
    }
    out.push(next);
  }
  return out;
}

const PASTE_ROW = (d: Designer, anchor: () => void): ContextItem['pasteRow'] => {
  // The trial pastes into the right-clicked cell, so every button re-anchors the selection first.
  const mode = (command: string) => () => { anchor(); d.executeBuiltin(command); };
  // Trial row order (TASK 55): clipboard+page, +fx, +123, +%-brush, +%-123, +%-fx.
  return [
    { id: 'pasteAll', icon: 'context-paste-all', title: cm('pasteAll'), menuName: 'designerPasteAll', action: mode('pasteAll') },
    { id: 'pasteFormula', icon: 'context-paste-formula', title: cm('pasteFormula'), menuName: 'pasteFormula', action: mode('pasteFormulas') },
    { id: 'pasteValues', icon: 'context-paste-values', title: cm('pasteValue'), menuName: 'designerPasteValues', action: mode('pasteValues') },
    { id: 'pasteFormatting', icon: 'context-paste-formatting', title: cm('pasteFormatting'), menuName: 'designerPasteFormatting', action: mode('pasteFormatting') },
    { id: 'pasteValuesFormatting', icon: 'context-paste-values-formatting', title: cm('valuesFormatting'), menuName: 'pasteValuesFormatting', action: mode('pasteValuesAndFormatting') },
    { id: 'pasteFormulaFormatting', icon: 'context-paste-formula-formatting', title: cm('formulaFormatting'), menuName: 'pasteFormulaFormatting', action: mode('pasteFormulasAndFormatting') },
  ];
};

/** Table whose range contains the cell (null when outside any table). */
export function tableAt(sheet: { tables: { all(): Table[] } }, row: number, col: number): TableRef | null {
  for (const table of sheet.tables.all()) {
    const r = table.range();
    if (row >= r.row && row < r.row + r.rowCount && col >= r.col && col < r.col + r.colCount) return { table, range: { row: r.row, col: r.col, rowCount: r.rowCount, colCount: r.colCount } };
  }
  return null;
}

/** True when the cell lies inside any pivot table's range (public PivotTable.getRange API:
 *  returns { page, content } — the content area is the on-sheet grid of the pivot). */
function pivotAt(sheet: Worksheet, row: number, col: number): boolean {
  for (const pivot of pivotTablesOf(sheet).all()) {
    const ranges = [pivot.getRange()?.content, pivot.getRange()?.page].filter(Boolean) as { row: number; col: number; rowCount: number; colCount: number }[];
    for (const r of ranges) {
      if (row >= r.row && row < r.row + r.rowCount && col >= r.col && col < r.col + r.colCount) return true;
    }
  }
  return false;
}

/** Selection bounds clamped to the table so Insert/Delete submenu actions stay inside it. */
function selectionBounds(sheet: Worksheet, range: TableRef['range']): { startRow: number; endRow: number; startCol: number; endCol: number } {
  const sel = sheet.getSelections()[0] ?? { row: -1, col: -1, rowCount: 0, colCount: 0 };
  const startRow = sel.row >= range.row ? sel.row : range.row;
  const endRow = sel.row >= 0 && sel.rowCount > 0 && sel.row + sel.rowCount - 1 <= range.row + range.rowCount - 1 ? sel.row + sel.rowCount - 1 : range.row + range.rowCount - 1;
  const startCol = sel.col >= range.col ? sel.col : range.col;
  const endCol = sel.col >= 0 && sel.colCount > 0 && sel.col + sel.colCount - 1 <= range.col + range.colCount - 1 ? sel.col + sel.colCount - 1 : range.col + range.colCount - 1;
  return { startRow, endRow, startCol, endCol };
}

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
  wb.setActiveSheetIndex(next >= 0 ? next : lastVisible >= 0 ? lastVisible : 0);
  wb.undoManager().clear();
}


/** Builds the menu entries for the given right-click context. */
export function buildContextItems(d: Designer, menu: ContextMenuState): ContextItem[] {
  const sheet: Worksheet = d.getWorkbook().getActiveSheet();
  const clip = internals(sheet)._clipboardMode();
  const anchor = (): void => { if (menu.row >= 0 && menu.col >= 0) { sheet.setActiveCell(menu.row, menu.col); sheet.setSelection(menu.row, menu.col, 1, 1); } };
  // TASK 106: the Paste Options buttons are different — a right-click INSIDE a multi-cell selection
  // keeps it (measured on the official: J4:M4 selected, right-click L4, "Paste Value" fills all four
  // and the selection stays), so they only re-anchor when the clicked cell is outside the selection.
  const anchorKeepSelection = (): void => {
    if (menu.row < 0 || menu.col < 0) return;
    const inside = sheet.getSelections().some((r) => r.row >= 0 && r.col >= 0
      && menu.row >= r.row && menu.row < r.row + r.rowCount && menu.col >= r.col && menu.col < r.col + r.colCount);
    if (inside) return;
    sheet.setActiveCell(menu.row, menu.col); sheet.setSelection(menu.row, menu.col, 1, 1);
  };
  const run = (action: () => void): (() => void) => () => { anchor(); action(); };
  const focus = (axis: 'row' | 'col'): (() => void) => () => {
    // Keep an existing whole-row/column selection that already covers the right-clicked header so
    // Insert/Delete/Hide/Format apply to ALL selected rows/columns (the official keeps the block;
    // collapsing to the single right-clicked header acted on one row — TASK 106). Only focus the
    // single header when the current selection does not already represent it (e.g. a cell range).
    const R = sheet.getRowCount(), C = sheet.getColumnCount();
    if (axis === 'row' && menu.row >= 0) {
      const covered = sheet.getSelections().some((r) => r.col < 0 && (r.row < 0 || (r.row <= menu.row && menu.row < r.row + (r.rowCount < 0 ? R : r.rowCount))));
      if (!covered) sheet.setSelection(menu.row, -1, 1, -1);
    }
    if (axis === 'col' && menu.col >= 0) {
      const covered = sheet.getSelections().some((r) => r.row < 0 && (r.col < 0 || (r.col <= menu.col && menu.col < r.col + (r.colCount < 0 ? C : r.colCount))));
      if (!covered) sheet.setSelection(-1, menu.col, -1, 1);
    }
  };

  const clipboardHead = (pasteSpecial: boolean): ContextItem[] => {
    const head: ContextItem[] = [
      { id: 'cut', label: cm('cut'), menuName: 'contextMenuCut', icon: 'ribbon-button-cut', action: () => d.executeBuiltin('cut') },
      { id: 'copy', label: cm('copy'), menuName: 'contextMenuCopy', icon: 'ribbon-button-copy', action: () => d.executeBuiltin('copy') },
      { id: 'pasteOptions', label: cm('pasteOptions'), menuName: 'contextMenuPaste', pasteRow: PASTE_ROW(d, anchorKeepSelection) },
    ];
    if (pasteSpecial && clip === 'copy') head.push({ id: 'pasteSpecial', label: cm('pasteSpecial'), menuName: 'ContextMenuPasteSpecial', action: () => d.showPasteSpecial() });
    return head;
  };

  if (menu.kind === 'row' || menu.kind === 'col') {
    const isRow = menu.kind === 'row';
    const select = focus(isRow ? 'row' : 'col');
    const items: ContextItem[] = clipboardHead(clip !== 'none');
    if (clip === 'none') items.push({ id: 'insert', label: cm('insert'), menuName: isRow ? 'gc.spread.contextMenu.insertRows' : 'gc.spread.contextMenu.insertColumns', action: () => { select(); d.executeBuiltin(isRow ? 'insertSheetRows' : 'insertSheetColumns'); } });
    items.push(
      { id: 'delete', label: cm('delete'), menuName: isRow ? 'gc.spread.contextMenu.deleteRows' : 'gc.spread.contextMenu.deleteColumns', action: () => { select(); d.executeBuiltin(isRow ? 'deleteSheetRows' : 'deleteSheetColumns'); } },
      { id: 'clear', label: cm('clearContents'), menuName: 'gc.spread.contextMenu.clearContents', action: () => { select(); d.executeBuiltin('clearContent'); } },
    );
    if (clip === 'copy') items.push({ id: 'insertCopiedCells', label: cm('insertCopiedCells'), menuName: isRow ? 'gc.spread.contextMenu.rowHeaderinsertCopiedCells' : 'gc.spread.contextMenu.colHeaderinsertCopiedCells', action: () => { select(); d.runUndoable('insertCopiedCellsDirection', { direction: isRow ? 'down' : 'right' }); } });
    if (clip === 'cut') items.push({ id: 'insertCutCells', label: cm('insertCutCells'), menuName: isRow ? 'gc.spread.contextMenu.rowHeaderinsertCutCells' : 'gc.spread.contextMenu.colHeaderinsertCutCells', action: () => { select(); d.runUndoable('insertCutCellsDirection', { direction: isRow ? 'down' : 'right' }); } });
    items.push(
      { id: 'format', label: res(d, 'formatCells', 'Format Cells...'), menuName: 'formatCells', icon: 'context-format-cells', action: () => { select(); d.showFormatCells(); } },
    );
    // The trial shows "Transform Cells..." on both header menus; a header fully inside a
    // table behaves like a table cell and the trial suppresses it there (.probe/t51 evidence:
    // live plain-sheet probe shows it on col C, the table-covered pass2 crop did not).
    const headerInTable = isRow ? sheet.tables.all().some((t) => { const r = t.range(); return menu.row >= r.row && menu.row < r.row + r.rowCount; })
      : sheet.tables.all().some((t) => { const r = t.range(); return menu.col >= r.col && menu.col < r.col + r.colCount; });
    if (!headerInTable) items.push({ id: 'transform', label: cm('transformCells'), menuName: 'transformCells', icon: 'context-transform-cells', action: () => { select(); d.showTransformCells(); } });
    items.push(
      { id: 'tag', label: cm('tag'), menuName: isRow ? 'rowTag' : 'colTag', action: () => { select(); d.showHeaderTag(isRow ? 'row' : 'col', isRow ? menu.row : menu.col); } },
      /* TASK 122: these two labels followed the loaded language package via `contextMenu`. */
      { id: 'size', label: isRow ? res(d, 'rowHeight', 'Row Height...') : res(d, 'columnWidth', 'Column Width...'), menuName: isRow ? 'rowHeight' : 'columnWidth', action: () => { select(); d.showDimensionDialog(isRow ? 'row' : 'column'); } },
      { id: 'hide', label: cm('hide'), menuName: isRow ? 'gc.spread.contextMenu.hideRows' : 'gc.spread.contextMenu.hideColumns', action: () => { select(); d.executeBuiltin(isRow ? 'hideRows' : 'hideColumns'); } },
      { id: 'unhide', label: cm('unhide'), menuName: isRow ? 'gc.spread.contextMenu.unhideRows' : 'gc.spread.contextMenu.unhideColumns', action: () => { select(); d.executeBuiltin(isRow ? 'unHideRows' : 'unHideColumns'); } },
      { id: 'headers', label: cm('headers'), menuName: isRow ? 'rowHeaders' : 'columnHeaders', action: () => { select(); d.showHeadersDialog(isRow ? 'row' : 'col', isRow ? menu.row : menu.col); } },
    );
    if (!isRow) items.push({ id: 'outlineColumn', label: cm('outlineColumn'), menuName: 'contextMenuOutlineColumn', action: () => { select(); d.showOutlineColumnDialog(menu.col); } });
    return items;
  }

  if (menu.kind === 'corner') {
    const items: ContextItem[] = clipboardHead(clip !== 'none');
    items.push(
      { id: 'clear', label: cm('clearContents'), menuName: 'gc.spread.contextMenu.clearContents', action: () => d.executeBuiltin('clearContent') },
      { id: 'filter', label: cm('filter'), menuName: 'gc.spread.contextMenu.filter', action: () => d.executeBuiltin('setFilterData') },
      sortItem(d, sheet, true),
    );
    const cornerTable = sheet.tables.all()[0];
    if (cornerTable) {
      // With a table on the sheet the trial swaps "Transform Cells..." for a Table submenu
      // placed before Format Cells (.probe/t51/out/official/m2-corner.png).
      items.push(tableItem(d, sheet, tableAt(sheet, 0, 0)?.table ?? cornerTable));
      items.push({ id: 'format', label: res(d, 'formatCells', 'Format Cells...'), menuName: 'formatCells', icon: 'context-format-cells', action: () => d.showFormatCells() });
    } else {
      items.push(
        { id: 'format', label: res(d, 'formatCells', 'Format Cells...'), menuName: 'formatCells', icon: 'context-format-cells', action: () => d.showFormatCells() },
        { id: 'transform', label: cm('transformCells'), menuName: 'transformCells', icon: 'context-transform-cells', action: () => d.showTransformCells() },
      );
    }
    if (hasHyperlinkInRange(sheet)) items.push({ id: 'removeHyperlinks', label: cm('removeHyperlinks'), menuName: 'removeHyperlinks', action: () => d.runUndoable('removeHyperlinks', {}) });
    items.push(
      { id: 'defineName', label: cm('defineName'), menuName: 'defineName', action: () => d.showNewName() },
      { id: 'tag', label: cm('tag'), menuName: 'cellTag', action: () => d.showCornerTag() },
    );
    return items;
  }

  if (menu.kind === 'cell') {
    // TASK 147 (battery key menus.wholeSheetCell): the trial picks the table-style menu (plain
    // Insert/Delete + Table submenu, no Transform Cells) when the SELECTION touches a table —
    // not only when the right-clicked cell is inside one. Right-clicking an empty cell with the
    // whole sheet selected gives the table menu; a plain multi-cell range outside a table keeps
    // the dialog-style Insert.../Delete... + Transform Cells.
    const touchesTable = (t: Table): boolean => sheet.getSelections().some((s) => {
      const r = t.range();
      const sr = s.row < 0 ? 0 : s.row, src = s.row < 0 || s.rowCount < 0 ? sheet.getRowCount() : s.rowCount;
      const sc = s.col < 0 ? 0 : s.col, scc = s.col < 0 || s.colCount < 0 ? sheet.getColumnCount() : s.colCount;
      return sr < r.row + r.rowCount && sr + src > r.row && sc < r.col + r.colCount && sc + scc > r.col;
    });
    const selectionTable = sheet.tables.all().find(touchesTable);
    const inTable = tableAt(sheet, menu.row, menu.col) ?? (selectionTable ? { table: selectionTable, range: selectionTable.range() } : null);
    // Pivot-table range behaves like a menu-wise table: the trial suppresses
    // "Transform Cells..." there (.probe/t51/out/official/menu-pivot-sub7.png).
    // T55 pass 2 Custom Sort rule: the live trial keeps "Custom Sort..." ENABLED for plain,
    // empty and table cells (hover-read in ?side=official, 2026-11-18; the greyed items in
    // menu-tablecell/menu-cell-sub7.png belong to dimmed/modal captures), while
    // menu-pivot-sub7.png shows the only genuine grey — inside a pivot range.
    const inPivot = pivotAt(sheet, menu.row, menu.col);
    const items: ContextItem[] = clipboardHead(clip !== 'none');
    if (clip === 'none') {
      if (inTable) {
        items.push(insertTableSubmenu(d, sheet, inTable), deleteTableSubmenu(d, sheet, inTable));
      } else {
        items.push(
          { id: 'insertCells', label: cm('insert2'), menuName: 'insertDialog', action: run(() => d.showInsertCellsDialog()) },
          { id: 'deleteCells', label: cm('delete2'), menuName: 'deleteDialog', action: run(() => d.showDeleteCellsDialog()) },
        );
      }
    } else if (clip === 'copy') {
      if (inTable) items.push(insertTableSubmenu(d, sheet, inTable), deleteTableSubmenu(d, sheet, inTable));
      else items.push({ id: 'deleteCells', label: cm('delete2'), menuName: 'deleteDialog', action: run(() => d.showDeleteCellsDialog()) });
    } else {
      items.push({ id: 'deleteCells', label: cm('delete2'), menuName: 'deleteDialog', action: run(() => d.showDeleteCellsDialog()) });
    }
    items.push({ id: 'clear', label: cm('clearContents'), menuName: 'gc.spread.contextMenu.clearContents', action: () => { anchorKeepSelection(); d.executeBuiltin('clearContent'); } });
    if (clip === 'copy' && !inTable) items.push({ id: 'insertCopiedCells', label: cm('insertCopiedCells2'), menuName: 'insertCopiedCells', action: () => undefined, submenu: shiftSubmenu(d, 'copied', run) });
    if (clip === 'cut' && !inTable) items.push({ id: 'insertCutCells', label: cm('insertCutCells2'), menuName: 'insertCutCells', action: () => undefined, submenu: shiftSubmenu(d, 'cut', run) });
    items.push(
      { id: 'filter', label: cm('filter'), menuName: 'gc.spread.contextMenu.filter', action: run(() => d.executeBuiltin('setFilterData')) },
      sortItem(d, sheet, inPivot),
    );
    if (inTable) items.push(tableItem(d, sheet, inTable.table));
    const comment = sheet.comments.get(menu.row, menu.col);
    const thread = sheet.threadedComments.get(menu.row, menu.col);
    const commentCmd = (cmd: string, historyCmd: string, extra: Record<string, unknown> = {}): void => {
      d.getWorkbook().commandManager().execute({ cmd, sheetName: sheet.name(), row: menu.row, col: menu.col, viaDesigner: true, _historyCmd: historyCmd, ...extra });
      d.invalidate();
    };
    if (thread) {
      items.push(
        { id: 'replyThreadedComment', label: cm('replyToThreadedComment'), menuName: 'gc.spread.editThreadedComment', action: run(() => d.commentUi().openThread()) },
        /* TASK 157 item 5 (`.probe/t157/k63-threaded.mjs`, 19.2.5 trial): the menu's Delete Threaded
         * Comment removes the thread, CLOSES the open card and records `removeThreadedComment`. */
        { id: 'deleteThreadedComment', label: cm('deleteThreadedComment'), menuName: 'gc.spread.contextMenu.deleteThreadedComment', action: () => { commentCmd('removeThreadedComment', 'removeThreadedComment'); d.commentUi().deleteThread(); } },
      );
    } else if (comment) {
      items.push(
        { id: 'editComment', label: cm('editComment'), menuName: 'gc.spread.editComment', action: run(() => d.commentUi().editComment()) },
        /* TASK 157 item 5 (`.probe/t157/k44-comment-link.mjs` C_afterDelete): the trial records the
         * menu delete as `gc.spread.contextMenu.deleteComment` and one Ctrl+Z brings the note back. */
        { id: 'deleteComment', label: cm('deleteComment'), menuName: 'gc.spread.contextMenu.deleteComment', action: () => commentCmd('deleteComment', 'gc.spread.contextMenu.deleteComment') },
        { id: 'toggleComment', label: cm('showHideComments'), menuName: 'gc.spread.contextMenu.toggleComment', action: () => d.commentUi().toggleComments() },
        { id: 'formatComment', label: cm('formatComment'), menuName: 'formatComment', action: () => d.showFormatComment() },
      );
    } else {
      items.push(
        /* TASK 157 item 5 (`.probe/t157/k63-threaded.mjs` A_afterNew): the trial records the menu's
         * New Threaded Comment as `gc.spread.contextMenu.insertThreadedComment`. */
        {
          id: 'newThreadedComment', label: cm('newThreadedComment'), menuName: 'gc.spread.insertThreadedComment', icon: 'context-new-threaded-comment',
          action: () => {
            anchor();
            commentCmd('addThreadedComment', 'gc.spread.contextMenu.insertThreadedComment');
            d.commentUi().openThread();
          },
        },
        /* TASK 157 item 5 (`.probe/t157/k53-ribbon-comments.mjs`): the trial's Insert Comment records
         * `gc.spread.contextMenu.insertComment`; the text commit later adds `changeComment`. */
        {
          id: 'insertComment', label: cm('insertComment'), menuName: 'gc.spread.insertComment', icon: 'context-insert-comment',
          action: () => {
            anchor();
            commentCmd('insertComment', 'gc.spread.contextMenu.insertComment');
            d.commentUi().insertComment(); // opens the editor on the comment the command created
          },
        },
      );
    }
    items.push(
      { id: 'format', label: res(d, 'formatCells', 'Format Cells...'), menuName: 'formatCells', icon: 'context-format-cells', action: run(() => d.showFormatCells()) },
    );
    if (!inTable && !inPivot) items.push({ id: 'transform', label: cm('transformCells'), menuName: 'transformCells', icon: 'context-transform-cells', action: run(() => d.showTransformCells()) });
    const linkedCell = sheet.getHyperlink(menu.row, menu.col) as { url?: string; target?: number } | null;
    if (linkedCell?.url) {
      /* TASK 157 item 6 (`.probe/t157/k46-link-comment.mjs`, 19.2.5 trial, real right-click on a
       * cell that carries a hyperlink): the trial replaces the "Link..." row with
       * "Edit Hyperlink...", "Open Hyperlink" and "Remove Hyperlink" at the same place, in that
       * order. "Remove Hyperlink" is undoable and records `Designer.removeHyperlink`. */
      items.push(
        { id: 'editHyperlink', label: cm('editHyperlink') + '...', menuName: 'editHyperlink', icon: 'context-link', action: run(() => d.showHyperlink()) },
        {
          id: 'openHyperlink', label: cm('openHyperlink'), menuName: 'openHyperlink',
          action: () => {
            const name = linkedCell.target === 1 ? '_self' : linkedCell.target === 2 ? '_parent' : linkedCell.target === 3 ? '_top' : '_blank';
            window.open(String(linkedCell.url), name);
          },
        },
        { id: 'removeHyperlink', label: cm('removeHyperlink'), menuName: 'removeHyperlink', icon: 'context-link', action: () => d.runUndoable('removeHyperlink', { row: menu.row, col: menu.col }) },
      );
    } else {
      items.push({ id: 'link', label: cm('link'), menuName: 'link', icon: 'context-link', action: run(() => d.showHyperlink()) });
    }
    items.push(
      { id: 'richText', label: cm('richText'), menuName: 'richText', icon: 'context-rich-text', action: run(() => d.showRichTextDialog(menu.row, menu.col)) },
      { id: 'defineName', label: cm('defineName'), menuName: 'defineName', action: run(() => d.showNewName()) },
      { id: 'tag', label: cm('tag'), menuName: 'cellTag', action: run(() => d.showCellTagDialog(menu.row, menu.col)) },
      { id: 'defaultValue', label: cm('defaultValue'), menuName: 'defaultValue', action: run(() => d.showDefaultValueDialog(menu.row, menu.col)) },
      { id: 'createTemplate', label: cm('createCellTemplate'), menuName: 'createNamedCellTemplate', action: run(() => d.showCreateCellTemplateDialog()) },
    );
    return items;
  }

  if (menu.kind === 'chart') {
    const chart = sheet.charts.get(String(menu.objectName ?? ""));
    const keep = (): void => { for (const item of sheet.charts.all()) item.isSelected(item.name() === menu.objectName); };
    const sub = (label: string, action: () => void, disabled = false, icon?: string): ContextSubItem => ({ id: label.toLowerCase(), label, disabled, icon, action: () => { keep(); action(); } });
    return [
      { id: 'cutChart', label: cm('cut'), menuName: 'floatingObjectCut', icon: 'ribbon-button-cut', action: () => { keep(); d.executeChartCommand('cut'); } },
      { id: 'copyChart', label: cm('copy'), menuName: 'floatingObjectCopy', icon: 'ribbon-button-copy', action: () => { keep(); d.executeChartCommand('copy'); } },
      { id: 'resetChartStyle', label: cm('resetToMatchStyle'), menuName: 'resetChartColor', icon: 'context-chart-reset', action: () => { keep(); chart?.colorScheme(undefined); chartInternals(chart)?.chartAreaStyle({ fill: '#ffffff', stroke: '#d9d9d9' }); d.invalidate(); } },
      { id: 'changeChartType', label: cm('changeChartType'), menuName: 'changeChartTypeDialog', icon: 'context-chart-type', action: () => { keep(); d.showChangeChartTypeDialog(chart); } },
      { id: 'selectChartData', label: cm('selectData'), menuName: 'selectChartDataDialog', icon: 'context-chart-selectdata', action: () => { keep(); d.showSelectDataDialog(chart); } },
      { id: 'moveChart', label: cm('moveChart'), menuName: 'moveChartDialog', icon: 'context-chart-move', action: () => { keep(); d.showMoveChartDialog(chart); } },
      // Known gap (docs/STATUS.md T51): the trial names this row per hit zone inside the chart
      // ("Format Chart Area..." / "Format Plot Area..." / "Format Data Series..."); we use the
      // chart-area name (verified against the paired gate's probe zone).
      { id: 'formatChartArea', label: cm('formatChartArea'), menuName: 'formatChart', icon: 'context-chart-formatseries', action: () => { keep(); d.showFormatChartAreaDialog(chart); } },
      {
        id: 'chartGroup', label: cm('group'), menuName: 'groupShape', icon: 'context-chart-group',
        submenu: [sub('Group', () => d.invalidate(), true, 'ribbon-button-shape-group'), sub('Ungroup', () => d.invalidate(), true, 'ribbon-button-shape-ungroup')],
      },
      {
        id: 'bringChartForward', label: cm('bringForward'), menuName: 'ctxBringShapeForwardGroup', icon: 'ribbon-button-shape-bring-forward',
        submenu: [sub('Bring Forward', () => { d.executeChartCommand('bringForward'); }, false, 'context-sub-bring-forward'), sub('Bring To Front', () => { d.executeChartCommand('bringToFront'); }, false, 'context-sub-bring-to-front')],
      },
      {
        id: 'sendChartBackward', label: cm('sendBackward'), menuName: 'ctxSendShapeBackwardGroup', icon: 'ribbon-button-shape-send-backward',
        submenu: [sub('Send Backward', () => { d.executeChartCommand('sendBackward'); }, false, 'context-sub-send-backward'), sub('Send To Back', () => { d.executeChartCommand('sendToBack'); }, false, 'context-sub-send-to-back')],
      },
      { id: 'saveChartPicture', label: cm('saveAsPicture'), menuName: 'saveAsPicture', action: () => { keep(); d.saveChartAsPicture(chart); } },
    ];
  }
  return [];
}


function shiftSubmenu(d: Designer, kind: 'copied' | 'cut', run: (action: () => void) => () => void): ContextSubItem[] {
  const prefix = kind === 'copied' ? 'gc.spread.contextMenu.insertCopiedCells' : 'gc.spread.contextMenu.insertCutCells';
  return [
    { id: 'shiftRight', label: cm('shiftCellsRight'), menuName: `${prefix}shiftCellsRight`, icon: 'context-insert-columns-right', action: run(() => d.runUndoable(kind === 'copied' ? 'insertCopiedCellsDirection' : 'insertCutCellsDirection', { direction: 'right' })) },
    { id: 'shiftDown', label: cm('shiftCellsDown'), menuName: `${prefix}shiftCellsDown`, icon: 'context-insert-rows-below', action: run(() => d.runUndoable(kind === 'copied' ? 'insertCopiedCellsDirection' : 'insertCutCellsDirection', { direction: 'down' })) },
  ];
}

function sortItem(d: Designer, sheet: Worksheet, customDisabled = false): ContextItem {
  const submenu: ContextSubItem[] = [
    { id: 'sortAZ', label: cm('sortAToZ'), menuName: 'contextMenuSortAscend', icon: 'ribbon-button-sortAZ', action: () => d.executeBuiltin('sortAZData') },
    { id: 'sortZA', label: cm('sortZToA'), menuName: 'contextMenuSortDescend', icon: 'ribbon-button-sortZA', action: () => d.executeBuiltin('sortZAData') },
    { id: 'customSort', label: cm('customSort'), menuName: 'customSort', icon: 'ribbon-button-sort', action: () => d.showSort(), disabled: customDisabled },
  ];
  void sheet;
  return { id: 'sort', label: cm('sort'), menuName: 'sort', submenu };
}

/** True when any cell of the used range carries a hyperlink (drives Remove Hyperlinks visibility). */
function hasHyperlinkInRange(sheet: Worksheet): boolean {
  const used = internals(sheet)._usedRange?.() ?? { row: 0, col: 0 };
  for (let r = 0; r <= used.row; r++) for (let c = 0; c <= used.col; c++) if (sheet.getHyperlink(r, c)) return true;
  return false;
}

function insertTableSubmenu(d: Designer, sheet: Worksheet, ref: TableRef): ContextItem {
  const bounds = selectionBounds(sheet, ref.range);
  const submenu: ContextSubItem[] = [
    { id: 'tableColumnsLeft', label: cm('tableColumnsToTheLeft'), menuName: 'tableInsertColumnsLeftForContextMenu', icon: 'context-insert-columns-left', action: () => d.runUndoable('tableInsert', { where: 'columns', at: bounds.startCol, count: Math.max(1, bounds.endCol - bounds.startCol + 1), table: String(ref.table.name()) }) },
  ];
  if (bounds.endCol === ref.range.col + ref.range.colCount - 1) submenu.push({ id: 'tableColumnsRight', label: cm('tableColumnsToTheRight'), menuName: 'tableInsertColumnsRightForContextMenu', icon: 'context-insert-columns-right', action: () => d.runUndoable('tableInsert', { where: 'columns', at: bounds.endCol + 1, count: Math.max(1, bounds.endCol - bounds.startCol + 1), table: String(ref.table.name()) }) });
  submenu.push({ id: 'tableRowsAbove', label: cm('tableRowsAbove'), menuName: 'tableRowsAboveForContextMenu', icon: 'context-insert-rows-above', action: () => d.runUndoable('tableInsert', { where: 'rows', at: bounds.startRow, count: Math.max(1, bounds.endRow - bounds.startRow + 1), table: String(ref.table.name()) }) });
  if (bounds.endRow === ref.range.row + ref.range.rowCount - 1) submenu.push({ id: 'tableRowBelow', label: cm('tableRowBelow'), menuName: 'tableInsertRowsBelowForContextMenu', icon: 'context-insert-rows-below', action: () => d.runUndoable('tableInsert', { where: 'rows', at: bounds.endRow + 1, count: Math.max(1, bounds.endRow - bounds.startRow + 1), table: String(ref.table.name()) }) });
  return { id: 'insert', label: cm('insert'), menuName: 'tableInsert', submenu };
}

function deleteTableSubmenu(d: Designer, sheet: Worksheet, ref: TableRef): ContextItem {
  const bounds = selectionBounds(sheet, ref.range);
  return {
    id: 'delete', label: cm('delete'), menuName: 'tableDelete',
    submenu: [
      { id: 'tableColumns', label: cm('tableColumns'), menuName: 'tableDeleteColumnsForContextMenu', icon: 'context-delete-columns', action: () => d.runUndoable('tableDelete', { what: 'columns', at: bounds.startCol, count: Math.max(1, bounds.endCol - bounds.startCol + 1), table: String(ref.table.name()) }) },
      { id: 'tableRows', label: cm('tableRows'), menuName: 'tableDeleteRowsForContextMenu', icon: 'context-delete-rows', action: () => d.runUndoable('tableDelete', { what: 'rows', at: bounds.startRow, count: Math.max(1, bounds.endRow - bounds.startRow + 1), table: String(ref.table.name()) }) },
    ],
  };
}

function tableItem(d: Designer, sheet: Worksheet, table: Table | null): ContextItem {
  void sheet;
  const name = table ? String(table.name()) : '';
  return {
    id: 'table', label: cm('table'), menuName: 'table',
    submenu: [
      { id: 'totalsRow', label: cm('totalsRow'), menuName: 'totalsRow', icon: 'context-table-totals', action: () => d.runUndoable('toggleTableTotalsRow', { table: name }) },
      { id: 'convertToRange', label: cm('convertToRange'), menuName: 'contextMenuTableToRange', icon: 'context-convert-range', action: () => d.showConvertTableDialog(name) },
      // The trial performs no model change here for unbound tables.
      { id: 'convertToDataTable', label: cm('convertToDataTable'), menuName: 'TableConvertToDataTable', icon: 'context-convert-datatable', action: () => undefined, disabled: !table },
    ],
  };
}
