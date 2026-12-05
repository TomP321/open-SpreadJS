// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 157 items 5/6 — the cell context menu per cell state, measured on the 19.2.5 trial with a
 * real right-click (`.probe/t157/k44-comment-link.mjs`, `k47-comment-commands.mjs`,
 * `k55-comment-undo.mjs`):
 *  * a plain cell: … New Threaded Comment, Insert Comment, Format Cells..., Transform Cells..., Link...
 *  * a cell with a classic comment: Edit Comment, Delete Comment, Show/Hide Comments, Format Comment...
 *  * a cell that carries a hyperlink: Link... is REPLACED by Edit Hyperlink..., Open Hyperlink,
 *    Remove Hyperlink (the trial's exact rows, at the same place, in that order).
 */
import { describe, expect, it, vi } from 'vitest';
import {
  buildContextItems,
  type ContextMenuState,
} from '../lib/context-menu-items.ts';
import { resolveText } from '../lib/resolve.ts';
import { englishResources } from '../lib/resources.ts';

const r = (value: unknown): string => resolveText(value, englishResources);

function fakeSheet(over: Record<string, unknown> = {}): any {
  return {
    _clipboardMode: () => 'none',
    _usedRange: () => ({ row: 4, col: 5 }),
    getHyperlink: () => null,
    getRowHeight: () => 20,
    getColumnWidth: () => 70,
    getRowCount: () => 200,
    getColumnCount: () => 20,
    name: () => 'Sheet1',
    getActiveRowIndex: () => 3,
    getActiveColumnIndex: () => 3,
    getSelections: () => [{ row: 3, col: 3, rowCount: 1, colCount: 1 }],
    setActiveCell: vi.fn(),
    setSelection: vi.fn(),
    tables: { all: () => [] },
    comments: { get: () => null },
    threadedComments: { get: () => null },
    charts: { all: () => [], get: () => null },
    ...over,
  };
}

function fakeDesigner(sheet: any): any {
  const noop = () => undefined;
  const executed: any[] = [];
  return {
    executed,
    getWorkbook: () => ({
      getActiveSheet: () => sheet,
      commandManager: () => ({
        execute: (options: any) => {
          executed.push(options);
          return true;
        },
      }),
    }),
    executeBuiltin: vi.fn(noop),
    executeSpecial: vi.fn(noop),
    runUndoable: vi.fn(noop),
    invalidate: noop,
    showFormatCells: noop,
    showSort: noop,
    showNewName: noop,
    showHyperlink: noop,
    showFormatComment: noop,
    commentUi: () => ({
      openThread: noop,
      insertComment: noop,
      editComment: noop,
      toggleComments: noop,
    }),
    showPasteSpecial: noop,
    showInsertCellsDialog: noop,
    showDeleteCellsDialog: noop,
    showTransformCells: noop,
    showCellTagDialog: noop,
    showCornerTag: noop,
    showDefaultValueDialog: noop,
    showRichTextDialog: noop,
    showCreateCellTemplateDialog: noop,
    showDimensionDialog: noop,
    showHeadersDialog: noop,
    showOutlineColumnDialog: noop,
    executeChartCommand: noop,
    saveChartAsPicture: noop,
    showChangeChartTypeDialog: noop,
    showSelectDataDialog: noop,
    showMoveChartDialog: noop,
    showFormatChartAreaDialog: noop,
    host: { getBoundingClientRect: () => ({ left: 0, top: 0 }) },
    workbookStructureProtected: false,
  };
}

const labels = (items: { label: string }[]): string[] =>
  items.map((item) => r(item.label));
const state = (row = 3, col = 3): ContextMenuState => ({
  kind: 'cell',
  row,
  col,
});

describe('TASK 157: the cell menu follows the cell state (trial k44/k47/k55)', () => {
  it('a plain cell offers the comment-insert and the Link rows', () => {
    const items = buildContextItems(fakeDesigner(fakeSheet()), state());
    expect(labels(items)).toEqual([
      'Cut',
      'Copy',
      'Paste Options:',
      'Insert...',
      'Delete...',
      'Clear Contents',
      'Filter',
      'Sort',
      'New Threaded Comment',
      'Insert Comment',
      'Format Cells...',
      'Transform Cells...',
      'Link...',
      'Rich text...',
      'Define Name...',
      'Tag...',
      'Default Value...',
      'Create Cell Template...',
    ]);
  });

  it('a cell with a classic comment swaps in the comment rows (trial k44 B/C menus)', () => {
    const sheet = fakeSheet({
      comments: { get: () => ({ text: () => 'note one' }) },
    });
    const items = buildContextItems(fakeDesigner(sheet), state());
    expect(labels(items)).toEqual([
      'Cut',
      'Copy',
      'Paste Options:',
      'Insert...',
      'Delete...',
      'Clear Contents',
      'Filter',
      'Sort',
      'Edit Comment',
      'Delete Comment',
      'Show/Hide Comments',
      'Format Comment...',
      'Format Cells...',
      'Transform Cells...',
      'Link...',
      'Rich text...',
      'Define Name...',
      'Tag...',
      'Default Value...',
      'Create Cell Template...',
    ]);
  });

  it('a linked cell replaces Link... with Edit/Open/Remove Hyperlink (trial k46 B_menu, k55 B_linkedMenu)', () => {
    const sheet = fakeSheet({
      getHyperlink: () => ({
        url: 'https://example.com/target',
        tooltip: 'tip',
        target: 0,
      }),
    });
    const d = fakeDesigner(sheet);
    const items = buildContextItems(d, state());
    expect(labels(items)).toEqual([
      'Cut',
      'Copy',
      'Paste Options:',
      'Insert...',
      'Delete...',
      'Clear Contents',
      'Filter',
      'Sort',
      'New Threaded Comment',
      'Insert Comment',
      'Format Cells...',
      'Transform Cells...',
      'Edit Hyperlink...',
      'Open Hyperlink',
      'Remove Hyperlink',
      'Rich text...',
      'Define Name...',
      'Tag...',
      'Default Value...',
      'Create Cell Template...',
    ]);
    const find = (label: string) =>
      items.find((item) => r(item.label) === label);
    expect(find('Link...')).toBeUndefined();
    // The trial's Remove Hyperlink step is undoable under `Designer.removeHyperlink` (k46 B_afterRemove);
    // our menu runs it for the RIGHT-clicked cell only.
    const remove = find('Remove Hyperlink');
    expect(remove?.action).toBeTypeOf('function');
    remove!.action!();
    expect(d.runUndoable).toHaveBeenCalledWith('removeHyperlink', {
      row: 3,
      col: 3,
    });
  });

  it('the comment entries run the trial undoable core commands (k53/k44 stacks)', () => {
    const d = fakeDesigner(fakeSheet());
    const items = buildContextItems(d, state());
    const insert = items.find((item) => r(item.label) === 'Insert Comment');
    expect(insert?.action).toBeTypeOf('function');
    insert!.action!();
    expect(d.executed[0]).toMatchObject({
      cmd: 'insertComment',
      row: 3,
      col: 3,
      viaDesigner: true,
      _historyCmd: 'gc.spread.contextMenu.insertComment',
    });

    const withComment = fakeSheet({
      comments: { get: () => ({ text: () => 'note' }) },
    });
    const d2 = fakeDesigner(withComment);
    const del = buildContextItems(d2, state()).find(
      (item) => r(item.label) === 'Delete Comment',
    );
    expect(del?.action).toBeTypeOf('function');
    del!.action!();
    expect(d2.executed[0]).toMatchObject({
      cmd: 'deleteComment',
      row: 3,
      col: 3,
      viaDesigner: true,
      _historyCmd: 'gc.spread.contextMenu.deleteComment',
    });
  });
});
