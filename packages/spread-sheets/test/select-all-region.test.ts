// @vitest-environment jsdom
/* TASK 110 (MacBook user workflows, part 5): the trial's Cmd/Ctrl+A "current region" cycle, the
 * platform-mapped date chord, and the foreign-modifier guard. All expectations are the trial
 * measurements from the Mac-simulated AND plain pages (snapshots t110-region2-official-meta,
 * t110-kb3mac-*, `.probe/t110`); the trial sheet default is 200 rows x 20 cols. */
import { afterEach, describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { isMacPlatform } from '../lib/interaction.ts';
import type { Worksheet } from '../lib/worksheet.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

const { Workbook } = GC.Spread.Sheets;
stubCanvas2d();

const realPlatform = Object.getOwnPropertyDescriptor(
  Navigator.prototype,
  'platform',
);
function setPlatform(value: string): void {
  Object.defineProperty(navigator, 'platform', {
    configurable: true,
    get: () => value,
  });
}
afterEach(() => {
  delete (navigator as unknown as Record<string, unknown>).platform;
  if (realPlatform)
    Object.defineProperty(Navigator.prototype, 'platform', realPlatform);
});

function host(): { sheet: Worksheet; root: HTMLElement } {
  document.body.innerHTML = '<div id="sheet"></div>';
  const element = document.getElementById('sheet')!;
  Object.defineProperties(element, {
    clientWidth: { configurable: true, value: 600 },
    clientHeight: { configurable: true, value: 400 },
  });
  const workbook = new Workbook(element);
  const sheet = workbook.getSheet(0);
  // The trial's compare-sheet content: a filled A1:F5 block and one isolated cell I9 ('iso').
  const rows = [
    ['Region', 'Q1', 'Q2', 'Q3', 'Q4', 'Total'],
    ['North', 120, 135, 150, 165, 570],
    ['South', 90, 105, 95, 125, 415],
    ['East', 75, 80, 90, 100, 345],
    ['West', 110, 115, 105, 130, 460],
  ];
  sheet.setArray(0, 0, rows);
  sheet.setValue(8, 8, 'iso');
  const view = workbook._renderer()!;
  return { sheet, root: view.root };
}

const sel = (sheet: Worksheet) =>
  (sheet.getSelections() ?? []).map((r) => [
    r.row,
    r.col,
    r.rowCount,
    r.colCount,
  ]);
const whole = (sheet: Worksheet) => {
  const s = sel(sheet);
  return (
    s.length === 1 &&
    s[0][0] <= 0 &&
    s[0][1] <= 0 &&
    (s[0][2] < 0 || s[0][2] >= 200) &&
    (s[0][3] < 0 || s[0][3] >= 20)
  );
};
function press(root: HTMLElement, init: KeyboardEventInit): void {
  root.dispatchEvent(
    new KeyboardEvent(
      'keydown',
      Object.assign({ bubbles: true, cancelable: true }, init),
    ),
  );
}
/** Enter/Escape as a real browser delivers them: on the focused cell editor element. */
function pressEditor(root: HTMLElement, init: KeyboardEventInit): void {
  const editor = (root.ownerDocument ?? document).querySelector(
    '.gc-cell-editor',
  ) as HTMLElement | null;
  if (!editor) throw new Error('no cell editor found');
  editor.dispatchEvent(
    new KeyboardEvent(
      'keydown',
      Object.assign({ bubbles: true, cancelable: true }, init),
    ),
  );
}
const cmdA = (root: HTMLElement) =>
  press(root, { key: 'a', code: 'KeyA', keyCode: 65, ctrlKey: true });

describe('TASK 110: Ctrl/Cmd+A current-region cycle (trial semantics)', () => {
  it('inside a filled block: region -> whole sheet -> region', () => {
    setPlatform('Win32');
    const { sheet, root } = host();
    sheet.setActiveCell(2, 2);
    sheet.setSelection(2, 2, 1, 1);
    cmdA(root);
    expect(sel(sheet)).toEqual([[0, 0, 5, 6]]);
    expect([sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()]).toEqual([
      2, 2,
    ]);
    cmdA(root);
    expect(whole(sheet)).toBe(true);
    expect([sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()]).toEqual([
      2, 2,
    ]); // the trial never moves the active cell on Cmd+A
    cmdA(root);
    expect(sel(sheet)).toEqual([[0, 0, 5, 6]]);
    expect([sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()]).toEqual([
      2, 2,
    ]);
  });

  it('empty cell inside the block bounds still selects the whole block region', () => {
    setPlatform('Win32');
    const { sheet, root } = host();
    sheet.clear(3, 3, 1, 1); // an empty cell inside the block
    sheet.setActiveCell(3, 3);
    sheet.setSelection(3, 3, 1, 1);
    cmdA(root);
    expect(sel(sheet)).toEqual([[0, 0, 5, 6]]);
  });

  it('empty cell directly below the block: block + own band (trial [0,0,6,6])', () => {
    setPlatform('Win32');
    const { sheet, root } = host();
    sheet.setActiveCell(5, 0);
    sheet.setSelection(5, 0, 1, 1);
    cmdA(root);
    expect(sel(sheet)).toEqual([[0, 0, 6, 6]]);
    cmdA(root);
    expect(whole(sheet)).toBe(true);
    cmdA(root);
    expect(sel(sheet)).toEqual([[0, 0, 6, 6]]);
  });

  it('isolated filled cell: its own cell equals the region, so press 1 jumps to the whole sheet', () => {
    setPlatform('Win32');
    const { sheet, root } = host();
    sheet.setActiveCell(8, 8);
    sheet.setSelection(8, 8, 1, 1);
    cmdA(root);
    expect(whole(sheet)).toBe(true);
    cmdA(root);
    expect(sel(sheet)).toEqual([[8, 8, 1, 1]]);
    cmdA(root);
    expect(whole(sheet)).toBe(true);
  });

  it('empty cell just above the isolated cell: extends down to include it (trial [7,8,2,1])', () => {
    setPlatform('Win32');
    const { sheet, root } = host();
    sheet.setActiveCell(7, 8);
    sheet.setSelection(7, 8, 1, 1);
    cmdA(root);
    expect(sel(sheet)).toEqual([[7, 8, 2, 1]]);
  });

  it('empty cell with no data in any direction: whole sheet <-> active cell toggle', () => {
    setPlatform('Win32');
    const { sheet, root } = host();
    sheet.setActiveCell(11, 7);
    sheet.setSelection(11, 7, 1, 1);
    cmdA(root);
    expect(whole(sheet)).toBe(true);
    cmdA(root);
    expect(sel(sheet)).toEqual([[11, 7, 1, 1]]);
    cmdA(root);
    expect(whole(sheet)).toBe(true);
  });

  it('Cmd fires the cycle on a Mac-simulated page; the plain Ctrl there does NOT (guard)', () => {
    setPlatform('MacIntel');
    const { sheet, root } = host();
    expect(isMacPlatform()).toBe(true);
    sheet.setActiveCell(2, 2);
    sheet.setSelection(2, 2, 1, 1);
    press(root, { key: 'a', code: 'KeyA', keyCode: 65, metaKey: true });
    expect(sel(sheet)).toEqual([[0, 0, 5, 6]]);
    press(root, { key: 'a', code: 'KeyA', keyCode: 65, ctrlKey: true }); // foreign modifier: no-op on a Mac
    expect(sel(sheet)).toEqual([[0, 0, 5, 6]]);
  });

  it('Cmd+arrows are ignored on a Windows/Linux page (trial), while Ctrl+arrows jump', () => {
    setPlatform('Win32');
    const { sheet, root } = host();
    sheet.setActiveCell(2, 2);
    sheet.setSelection(2, 2, 1, 1);
    press(root, { key: 'ArrowDown', keyCode: 40, metaKey: true }); // foreign modifier
    expect([sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()]).toEqual([
      2, 2,
    ]);
    press(root, {
      key: 'ArrowDown',
      keyCode: 40,
      metaKey: true,
      shiftKey: true,
    });
    expect(sel(sheet)).toEqual([[2, 2, 1, 1]]);
    press(root, { key: 'ArrowDown', keyCode: 40, ctrlKey: true });
    expect([sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()]).toEqual([
      4, 2,
    ]);
  });

  it('Ctrl+arrows are ignored on a Mac-simulated page (trial), while Cmd+arrows jump', () => {
    setPlatform('MacIntel');
    const { sheet, root } = host();
    sheet.setActiveCell(2, 2);
    sheet.setSelection(2, 2, 1, 1);
    press(root, { key: 'ArrowUp', keyCode: 38, ctrlKey: true }); // foreign modifier
    expect([sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()]).toEqual([
      2, 2,
    ]);
    press(root, { key: 'ArrowUp', keyCode: 38, metaKey: true });
    expect([sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()]).toEqual([
      0, 2,
    ]);
  });
});

describe('TASK 110: the date chord (trial: Ctrl+; on Windows/Linux, Cmd+Shift+; on macOS)', () => {
  const todayText = () => {
    const n = new Date();
    return `${n.getMonth() + 1}/${n.getDate()}/${n.getFullYear()}`;
  };

  it('Windows/Linux: Ctrl+; opens the editor with today typed in; Enter commits a local-midnight Date and moves down', () => {
    setPlatform('Win32');
    const { sheet, root } = host();
    sheet.setActiveCell(16, 7);
    sheet.setSelection(16, 7, 1, 1);
    press(root, { key: ';', code: 'Semicolon', keyCode: 186, ctrlKey: true });
    expect(sheet.isEditing()).toBe(true);
    expect(workbookEditorValue(root)).toBe(todayText());
    pressEditor(root, { key: 'Enter', keyCode: 13 });
    const v = sheet.getValue(16, 7);
    expect(v instanceof Date).toBe(true);
    expect((v as Date).toTimeString().slice(0, 8)).toBe('00:00:00');
    expect([sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()]).toEqual([
      17, 7,
    ]);
  });

  it('Windows/Linux: Ctrl+Shift+; does nothing (Escape after the chord cancels the pending date)', () => {
    setPlatform('Win32');
    const { sheet, root } = host();
    sheet.setActiveCell(16, 7);
    sheet.setSelection(16, 7, 1, 1);
    press(root, {
      key: ';',
      code: 'Semicolon',
      keyCode: 186,
      ctrlKey: true,
      shiftKey: true,
    });
    expect(sheet.isEditing()).toBe(false);
    expect(sheet.getValue(16, 7)).toBe(null);
    press(root, { key: ';', code: 'Semicolon', keyCode: 186, ctrlKey: true });
    expect(sheet.isEditing()).toBe(true);
    pressEditor(root, { key: 'Escape', keyCode: 27 });
    expect(sheet.isEditing()).toBe(false);
    expect(sheet.getValue(16, 7)).toBe(null);
  });

  it('macOS: Cmd+; inserts the date; Cmd+Shift+; and Ctrl+; do nothing (TASK 143 re-measurement)', () => {
    // TASK 110 pinned the Shift flag as flipped on macOS; TASK 143 re-measured the official Mac
    // build fresh (battery `e-ctrl-semi`, `e-ctrl-shift-semi`, `e-ctrl-semi-enter` on
    // `?platform=mac`, dumps `.probe/t143/iso138-{official,ours}.json`): the official inserts the
    // date on Cmd+; (editor opens, Enter commits a Date, the active cell moves down) and is a
    // no-op on Cmd+Shift+; — the same mapping as Ctrl+; / Ctrl+Shift+; on Windows.
    setPlatform('MacIntel');
    const { sheet, root } = host();
    sheet.setActiveCell(16, 7);
    sheet.setSelection(16, 7, 1, 1);
    press(root, { key: ';', code: 'Semicolon', keyCode: 186, ctrlKey: true });
    expect(sheet.isEditing()).toBe(false);
    press(root, {
      key: ';',
      code: 'Semicolon',
      keyCode: 186,
      metaKey: true,
      shiftKey: true,
    });
    expect(sheet.isEditing()).toBe(false);
    press(root, { key: ';', code: 'Semicolon', keyCode: 186, metaKey: true });
    expect(sheet.isEditing()).toBe(true);
    pressEditor(root, { key: 'Enter', keyCode: 13 });
    expect(sheet.getValue(16, 7) instanceof Date).toBe(true);
  });
});

function workbookEditorValue(root: HTMLElement): string {
  const editor = (root.ownerDocument ?? document).querySelector(
    '.gc-cell-editor',
  ) as HTMLTextAreaElement | null;
  return editor ? editor.value : '(no editor)';
}
