/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 156 item 5 (`.probe/t156/md2.mjs`, `md8.mjs`, official DOM `dbg-ctx3.mjs`): the reference
 * Designer registers its own 127-entry list into the public `spread.contextMenu.menuData` and
 * builds its right-click menus FROM that list: renaming an entry (`text`), greying it (`disable`)
 * or removing it from the array changes the menu on the next right-click; `visible:false` is
 * ignored (the trial still shows the row) and the row structure is
 * `div.gc-ui-contextmenu-menuitem > div.gc-ui-contextmenu-menuitem-content.gc-ui-contextmenu-executable[role=menuitem] > span.gc-ui-contextmenu-text`.
 * Every expectation below is the trial's recorded behaviour.
 */
import { describe, expect, it, vi } from 'vitest';

import {
  applyMenuData,
  buildContextItems,
  type ContextItem,
  type ContextMenuState,
} from '../lib/context-menu-items.ts';
import {
  DESIGNER_MENU_ENTRIES,
  designerMenuDefaultText,
  installDesignerMenuData,
} from '../lib/context-menu-registry.ts';
import { resolveText } from '../lib/resolve.ts';
import { englishResources } from '../lib/resources.ts';

const r = (value: unknown): string => resolveText(value, englishResources);

/** Minimal stand-in for a core Worksheet (same shape as context-menu-items.test.ts). */
function fakeSheet(over: Record<string, unknown> = {}): any {
  return {
    _clipboardMode: () => 'none',
    _usedRange: () => ({ row: 4, col: 5 }),
    getHyperlink: () => null,
    getRowHeight: () => 20,
    getColumnWidth: () => 70,
    getRowCount: () => 200,
    getColumnCount: () => 20,
    getActiveRowIndex: () => 2,
    getActiveColumnIndex: () => 2,
    getSelections: () => [{ row: 2, col: 2, rowCount: 1, colCount: 1 }],
    setActiveCell: vi.fn(),
    setSelection: vi.fn(),
    tables: { all: () => [] },
    comments: { get: () => null },
    threadedComments: { get: () => null },
    charts: { all: () => [], get: () => null },
    ...over,
  };
}

/** Designer stub with a workbook whose `contextMenu.menuData` is the registry list. */
function fakeDesignerWithMenuData(sheet: any): { d: any; menuData: any[] } {
  const noop = () => undefined;
  const menuData = structuredClone(DESIGNER_MENU_ENTRIES);
  const d = {
    getWorkbook: () => ({
      getActiveSheet: () => sheet,
      contextMenu: { menuData },
    }),
    executeBuiltin: vi.fn(noop),
    executeSpecial: vi.fn(noop),
    runUndoable: vi.fn(noop),
    invalidate: noop,
    showFormatCells: noop,
    showSort: noop,
    showNewName: noop,
    showHyperlink: noop,
    showPasteSpecial: noop,
    showInsertCellsDialog: noop,
    showDeleteCellsDialog: noop,
    showTransformCells: noop,
    showCellTagDialog: noop,
    showHeaderTag: noop,
    showCornerTag: noop,
    showDefaultValueDialog: noop,
    showRichTextDialog: noop,
    showCreateCellTemplateDialog: noop,
    showFormatComment: noop,
    showHeadersDialog: noop,
    showDimensionDialog: noop,
    showOutlineColumnDialog: noop,
    showMoveOrCopySheet: noop,
    showUnhideSheet: noop,
    commentUi: () => ({
      openThread: noop,
      insertComment: noop,
      editComment: noop,
      toggleComments: noop,
    }),
    resources: englishResources,
  };
  return { d, menuData };
}

const cellMenu: ContextMenuState = { kind: 'cell', row: 2, col: 2 };

/** Registry entry by name, searching top level and nested subMenu lists (as the app edits them). */
function entryOf(md: any[], name: string): any {
  for (const e of md) {
    if (e.name === name) return e;
    const sub = (e.subMenu ?? []).find((x: any) => x.name === name);
    if (sub) return sub;
  }
  return undefined;
}

/** Remove the entry with that name (nested lists included), like an app customizing menuData. */
function removeEntry(md: any[], name: string): void {
  const top = md.findIndex((e) => e.name === name);
  if (top >= 0) {
    md.splice(top, 1);
    return;
  }
  for (const e of md) {
    const j = (e.subMenu ?? []).findIndex((x: any) => x.name === name);
    if (j >= 0) {
      e.subMenu.splice(j, 1);
      return;
    }
  }
}

const find = (items: ContextItem[], id: string): ContextItem | undefined =>
  items.find((i) => i.id === id);
const texts = (items: ContextItem[]): string[] => items.map((i) => r(i.label));

describe('TASK 156: designer menuData registry (install + apply, trial parity)', () => {
  it('registers the trial 127-entry list into a pristine contextMenu.menuData', () => {
    const coreNames = ['gc.spread.cut', 'gc.spread.copy', 'gc.spread.paste'];
    const menu = { menuData: coreNames.map((name) => ({ name, text: name })) };
    installDesignerMenuData(menu as any);
    expect(menu.menuData.length).toBe(127);
    expect(menu.menuData[0]).toMatchObject({
      name: 'contextMenuCut',
      text: 'Cut',
      command: 'contextMenuCut',
    });
    // the four nameless separator rows and the nested lists are part of the registry
    expect(
      menu.menuData.filter((i: any) => !i.name && i.text === '').length,
    ).toBe(4);
    const pasteGroup = menu.menuData.find(
      (i: any) => i.name === 'designerPasteAll',
    );
    expect(pasteGroup).toMatchObject({
      text: 'Paste All',
      group: 'contextMenuPaste',
    });
    expect(
      (menu.menuData.find((i: any) => i.name === 'sort') as any).subMenu.map(
        (s: any) => s.name,
      ),
    ).toEqual([
      'contextMenuSortAscend',
      'contextMenuSortDescend',
      'customSort',
    ]);
    // core defaults are gone (the trial's menuData contains only the designer list)
    expect(menu.menuData.some((i: any) => i.name === 'gc.spread.copy')).toBe(
      false,
    );
  });

  it('is idempotent and keeps app customizations of already-installed entries', () => {
    const menu: any = { menuData: [] };
    installDesignerMenuData(menu);
    menu.menuData.find((i: any) => i.name === 'contextMenuCopy').text =
      'COPY-X';
    installDesignerMenuData(menu);
    expect(menu.menuData.length).toBe(127);
    expect(
      menu.menuData.find((i: any) => i.name === 'contextMenuCopy').text,
    ).toBe('COPY-X');
  });

  it('honours rename, disable and removal through the public menuData (trial md8)', () => {
    const { d, menuData } = fakeDesignerWithMenuData(fakeSheet());
    menuData.find((i: any) => i.name === 'contextMenuCopy').text = 'COPY-X';
    menuData.find(
      (i: any) => i.name === 'gc.spread.insertThreadedComment',
    ).disable = true;
    menuData.splice(
      menuData.findIndex(
        (i: any) => i.name === 'gc.spread.contextMenu.clearContents',
      ),
      1,
    );
    const items = applyMenuData(d, buildContextItems(d, cellMenu));
    const labels = texts(items);
    expect(labels).toContain('COPY-X');
    expect(find(items, 'copy')?.label).toBe('COPY-X');
    expect(find(items, 'newThreadedComment')?.disabled).toBe(true);
    expect(labels).not.toContain('Clear Contents');
    // untouched rows keep their resources-driven labels
    expect(find(items, 'format')?.label).toBe('Format Cells...');
  });

  it('keeps the language-package label while an entry text equals the registry default', () => {
    const { d } = fakeDesignerWithMenuData(fakeSheet());
    const items = applyMenuData(d, buildContextItems(d, cellMenu));
    const cut = find(items, 'cut');
    expect(cut?.label).toBe('${res.contextMenu.cut}'); // builder label survives untouched
    expect(r(cut!.label)).toBe('Cut');
    expect(designerMenuDefaultText('contextMenuCut')).toBe('Cut');
  });

  it('filters paste-option buttons and sub-menu rows by their menuData entries', () => {
    const { d, menuData } = fakeDesignerWithMenuData(fakeSheet());
    removeEntry(menuData, 'designerPasteValues');
    entryOf(menuData, 'customSort').disable = true;
    removeEntry(menuData, 'contextMenuSortDescend');
    const items = applyMenuData(d, buildContextItems(d, cellMenu));
    const paste = find(items, 'pasteOptions');
    expect(paste?.pasteRow?.map((b) => b.id)).toEqual([
      'pasteAll',
      'pasteFormula',
      'pasteFormatting',
      'pasteValuesFormatting',
      'pasteFormulaFormatting',
    ]);
    const sort = find(items, 'sort');
    expect(sort?.submenu?.map((s) => r(s.label))).toEqual([
      'Sort A to Z',
      'Custom Sort...',
    ]);
    expect(sort?.submenu?.find((s) => s.id === 'customSort')?.disabled).toBe(
      true,
    );
    const sheet = fakeSheet({
      tables: {
        all: () => [
          {
            name: () => 'Sales',
            range: () => ({ row: 0, col: 0, rowCount: 4, colCount: 3 }),
          },
        ],
      },
    });
    const { d: d2, menuData: md2 } = fakeDesignerWithMenuData(sheet);
    entryOf(md2, 'totalsRow').text = 'TOTALS-Z';
    const tableItems = applyMenuData(
      d2,
      buildContextItems(d2, { kind: 'cell', row: 1, col: 1 }),
    );
    const table = find(tableItems, 'table');
    expect(table?.submenu?.[0]?.label).toBe('TOTALS-Z');
  });

  it('hides rows whose mapped entry is missing but never hides unmapped rows', () => {
    const { d, menuData } = fakeDesignerWithMenuData(fakeSheet());
    for (const name of [
      'insertDialog',
      'deleteDialog',
      'richText',
      'defaultValue',
      'createNamedCellTemplate',
    ]) {
      menuData.splice(
        menuData.findIndex((i: any) => i.name === name),
        1,
      );
    }
    const items = applyMenuData(d, buildContextItems(d, cellMenu));
    const labels = texts(items);
    expect(labels).not.toContain('Insert...');
    expect(labels).not.toContain('Delete...');
    expect(labels).not.toContain('Rich text...');
    // every built cell row is mapped in the registry, so nothing else disappeared
    expect(labels).toContain('New Threaded Comment');
    expect(labels).toContain('Tag...');
    expect(find(items, 'link')?.menuName).toBe('link');
  });

  it('maps the per-area row names exactly like the trial registry (spot check)', () => {
    const { d } = fakeDesignerWithMenuData(fakeSheet());
    const row = applyMenuData(
      d,
      buildContextItems(d, { kind: 'row', row: 3, col: -1 }),
    );
    expect(find(row, 'insert')?.menuName).toBe(
      'gc.spread.contextMenu.insertRows',
    );
    expect(find(row, 'size')?.menuName).toBe('rowHeight');
    const col = applyMenuData(
      d,
      buildContextItems(d, { kind: 'col', row: -1, col: 2 }),
    );
    expect(find(col, 'insert')?.menuName).toBe(
      'gc.spread.contextMenu.insertColumns',
    );
    expect(find(col, 'size')?.menuName).toBe('columnWidth');
    expect(find(col, 'outlineColumn')?.menuName).toBe(
      'contextMenuOutlineColumn',
    );
    // with the untouched registry the menu is complete (nothing filtered)
    expect(texts(row)).toEqual([
      'Cut',
      'Copy',
      'Paste Options:',
      'Insert',
      'Delete',
      'Clear Contents',
      'Format Cells...',
      'Transform Cells...',
      'Tag...',
      'Row Height...',
      'Hide',
      'Unhide',
      'Headers...',
    ]);
  });
});
