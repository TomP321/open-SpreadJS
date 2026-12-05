// @vitest-environment jsdom
/*
 * TASK 161 — Windows keyboard QA: Ctrl+Enter / Ctrl+Shift+Enter inside the cell editor.
 * Measured on the 19.2.5 trial in apps/designer-compare (`?side=official&platform=win`, real
 * key presses, probe `.probe/t161/s11c.mjs` .. `s11h.mjs`):
 *  - Ctrl+Enter inserts a line break into the editor like Alt+Enter ('abc' Ctrl+Enter 'def'
 *    Enter commits "abc\ndef"; the formula '=1+' Ctrl+Enter '2' commits `1+2`); it does not
 *    commit, does not fill. Cmd+Enter (Meta) stays inert.
 *  - Ctrl+Shift+Enter commits the entry, keeps the active cell, writes the same entry into every
 *    cell of the selection (formulas verbatim, not translated) and a single Ctrl+Z restores them all.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

const { Workbook } = GC.Spread.Sheets;

interface SheetLike {
  getValue(row: number, col: number): unknown;
  getFormula(row: number, col: number): string | null;
  isEditing(): boolean;
  startEdit(selectAll?: boolean, defaultText?: string): void;
  setActiveCell(row: number, col: number): void;
  setSelection(
    row: number,
    col: number,
    rowCount: number,
    colCount: number,
  ): void;
  getActiveRowIndex(): number;
}
function host() {
  stubCanvas2d();
  document.body.innerHTML = '<div id="sheet"></div>';
  const element = document.getElementById('sheet')!;
  Object.defineProperties(element, {
    clientWidth: { configurable: true, value: 600 },
    clientHeight: { configurable: true, value: 400 },
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const workbook = new Workbook(element) as any;
  const sheet = workbook.getSheet(0) as SheetLike;
  const view = workbook._renderer() as {
    root: HTMLElement;
    editor: HTMLTextAreaElement;
    layout(): void;
    computeSlots(): void;
  };
  Object.defineProperties(view.root, {
    clientWidth: { configurable: true, value: 600 },
    clientHeight: { configurable: true, value: 400 },
  });
  view.layout();
  view.computeSlots();
  const press = (init: KeyboardEventInit) =>
    view.editor.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Enter',
        keyCode: 13,
        bubbles: true,
        cancelable: true,
        ...init,
      }),
    );
  const type = (text: string) => {
    view.editor.value += text;
    view.editor.dispatchEvent(new Event('input', { bubbles: true }));
  };
  return { workbook, sheet, view, press, type };
}

describe('TASK 161: Ctrl+Enter / Ctrl+Shift+Enter in the cell editor (trial, Windows)', () => {
  it('Ctrl+Enter inserts a line break and keeps editing; the commit stores the multi-line text', () => {
    const h = host();
    h.sheet.setActiveCell(2, 2);
    h.sheet.startEdit(true);
    h.type('abc');
    h.press({ ctrlKey: true });
    h.type('def');
    expect(h.sheet.isEditing()).toBe(true);
    expect(h.view.editor.value).toBe('abc\ndef');
    h.press({});
    expect(h.sheet.isEditing()).toBe(false);
    expect(h.sheet.getValue(2, 2)).toBe('abc\ndef');
  });

  it('Cmd+Enter (Meta) stays inert and Alt+Enter still breaks the line', () => {
    const h = host();
    h.sheet.setActiveCell(0, 0);
    h.sheet.startEdit(true);
    h.type('abc');
    h.press({ metaKey: true });
    h.type('def');
    expect(h.view.editor.value).toBe('abcdef');
    h.press({ altKey: true });
    expect(h.view.editor.value).toBe('abcdef\n');
  });

  it('Ctrl+Shift+Enter commits, keeps the active cell, fills the selection verbatim, one undo step', () => {
    const h = host();
    h.sheet.setSelection(3, 3, 2, 2);
    h.sheet.setActiveCell(3, 3);
    h.sheet.setSelection(3, 3, 2, 2);
    h.sheet.startEdit(true);
    h.type('=A1+1');
    h.press({ ctrlKey: true, shiftKey: true });
    expect(h.sheet.isEditing()).toBe(false);
    expect(h.sheet.getActiveRowIndex()).toBe(3);
    for (const [r, c] of [
      [3, 3],
      [3, 4],
      [4, 3],
      [4, 4],
    ])
      expect(h.sheet.getFormula(r, c)).toBe('A1+1');
    expect(
      h.workbook
        .undoManager()
        .getUndoStack()
        .map((o: { cmd: string }) => o.cmd),
    ).toEqual(['editCell']);
    h.workbook.undoManager().undo();
    for (const [r, c] of [
      [3, 3],
      [3, 4],
      [4, 3],
      [4, 4],
    ])
      expect(h.sheet.getFormula(r, c)).toBeNull();
    h.workbook.undoManager().redo();
    expect(h.sheet.getFormula(4, 4)).toBe('A1+1');
  });

  it('Ctrl+Shift+Enter with a plain value fills numbers', () => {
    const h = host();
    h.sheet.setActiveCell(0, 0);
    h.sheet.setSelection(0, 0, 3, 1);
    h.sheet.startEdit(true);
    h.type('8');
    h.press({ ctrlKey: true, shiftKey: true });
    expect([0, 1, 2].map((r) => h.sheet.getValue(r, 0))).toEqual([8, 8, 8]);
  });
});
