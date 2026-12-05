// @vitest-environment jsdom
/* TASK 157 item 3 (live trial battery `.probe/t157/k22-keyboard.mjs`, `k23-f4.mjs`, `k24-chords.mjs`,
 * `k27-enter-idle.mjs` on the 19.2.5 Designer): the everyday Windows chords.
 * Measured INERT on the trial (and inert here): F4 while editing (no $-toggle), Ctrl+1 (no Format
 * Cells dialog), Ctrl+K, Shift+F2, Ctrl+Shift+L, Ctrl+=, Ctrl+-, Ctrl++ , Ctrl+' (copy formula
 * above), Ctrl+Shift+;. Measured ACTIVE: Alt+= (AutoSum into the editor), Ctrl+; (date), the Enter
 * commit-move over a whole-row / whole-column / block selection (the selection is KEPT). */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import type { Worksheet } from '../lib/worksheet.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

const { Workbook } = GC.Spread.Sheets;
stubCanvas2d();

function host(): {
  sheet: Worksheet;
  root: HTMLElement;
  workbook: InstanceType<typeof Workbook>;
} {
  document.body.innerHTML = '<div id="sheet"></div>';
  const element = document.getElementById('sheet')!;
  Object.defineProperties(element, {
    clientWidth: { configurable: true, value: 600 },
    clientHeight: { configurable: true, value: 400 },
  });
  const workbook = new Workbook(element);
  const sheet = workbook.getSheet(0);
  for (let r = 0; r < 12; r++)
    for (let c = 0; c < 8; c++) sheet.setValue(r, c, r * 10 + c + 1);
  return { sheet, root: workbook._renderer()!.root, workbook };
}

function press(root: HTMLElement, init: KeyboardEventInit): void {
  root.dispatchEvent(
    new KeyboardEvent(
      'keydown',
      Object.assign({ bubbles: true, cancelable: true }, init),
    ),
  );
}
const sel = (sheet: Worksheet) =>
  (sheet.getSelections() ?? []).map((r) => [
    r.row,
    r.col,
    r.rowCount,
    r.colCount,
  ]);
const active = (sheet: Worksheet) => [
  sheet.getActiveRowIndex(),
  sheet.getActiveColumnIndex(),
];

describe('TASK 157: F4 is inert on the 19.2.5 trial (no Excel-style $ cycle)', () => {
  it('F4 while editing leaves the editor text and the committed reference relative', () => {
    const { sheet, root } = host();
    sheet.setFormula(11, 1, 'B2');
    sheet.setSelection(11, 1, 1, 1);
    sheet.startEdit(false, '=B2');
    expect(sheet.isEditing()).toBe(true);
    const editor = root.ownerDocument!.querySelector(
      '.gc-cell-editor',
    ) as HTMLTextAreaElement;
    expect(editor.value).toBe('=B2');
    for (let i = 0; i < 4; i++) press(editor, { key: 'F4', keyCode: 115 });
    expect(editor.value).toBe('=B2'); // trial: four F4 presses, still `=B2`
    press(editor, { key: 'Enter', keyCode: 13 });
    expect(sheet.getFormula(11, 1)).toBe('B2'); // trial stores `B2`, not `$B$2`
  });
  it('F4 on an idle cell changes nothing', () => {
    const { sheet, root } = host();
    sheet.setSelection(1, 1, 1, 1);
    press(root, { key: 'F4', keyCode: 115 });
    expect(sheet.isEditing()).toBe(false);
    expect(sheet.getFormula(1, 1)).toBe(null);
    expect(active(sheet)).toEqual([1, 1]);
  });
  it('the official command changeFormulaReference answers null headless and while editing', () => {
    const { sheet, workbook } = host();
    const cm = workbook.commandManager();
    sheet.setFormula(11, 1, 'B2');
    expect(
      cm.execute({ cmd: 'changeFormulaReference', sheetName: sheet.name() }),
    ).toBeUndefined();
    expect(
      cm.execute({
        cmd: 'changeFormulaReference',
        sheetName: sheet.name(),
        row: 11,
        col: 1,
      }),
    ).toBeUndefined();
    sheet.setSelection(11, 1, 1, 1);
    sheet.startEdit(false, '=B2');
    expect(
      cm.execute({ cmd: 'changeFormulaReference', sheetName: sheet.name() }),
    ).toBeUndefined();
    expect(
      cm.execute({
        cmd: 'changeFormulaReference',
        sheetName: sheet.name(),
        row: 11,
        col: 1,
      }),
    ).toBeUndefined();
    sheet.endEdit(true);
    expect(sheet.getFormula(11, 1)).toBe('B2');
  });
});

describe('TASK 157: the Excel chords the 19.2.5 trial leaves unregistered stay inert', () => {
  const inert: [string, KeyboardEventInit][] = [
    [
      'Ctrl+1 (no Format Cells dialog)',
      { key: '1', code: 'Digit1', keyCode: 49, ctrlKey: true },
    ],
    [
      'Ctrl+K (no hyperlink dialog)',
      { key: 'k', code: 'KeyK', keyCode: 75, ctrlKey: true },
    ],
    [
      'Shift+F2 (no comment editor)',
      { key: 'F2', keyCode: 113, shiftKey: true },
    ],
    [
      'Ctrl+Shift+L (no filter toggle)',
      { key: 'l', code: 'KeyL', keyCode: 76, ctrlKey: true, shiftKey: true },
    ],
    [
      "Ctrl+' (no copy-formula-above)",
      { key: "'", code: 'Quote', keyCode: 222, ctrlKey: true },
    ],
    [
      'Ctrl+- (no delete row)',
      { key: '-', code: 'Minus', keyCode: 189, ctrlKey: true },
    ],
    [
      'Ctrl+= (no insert row)',
      { key: '=', code: 'Equal', keyCode: 187, ctrlKey: true },
    ],
    [
      'Ctrl+Shift+= (no insert row)',
      { key: '+', code: 'Equal', keyCode: 187, ctrlKey: true, shiftKey: true },
    ],
    [
      'Ctrl+Shift+; (no time)',
      {
        key: ';',
        code: 'Semicolon',
        keyCode: 186,
        ctrlKey: true,
        shiftKey: true,
      },
    ],
  ];
  for (const [label, init] of inert) {
    it(label, () => {
      const { sheet, root } = host();
      sheet.setSelection(4, 1, 1, 1);
      press(root, init);
      expect(sheet.isEditing()).toBe(false);
      expect(sheet.getRowCount()).toBe(200);
      expect(sheet.getValue(4, 1)).toBe(42);
      expect(sheet.getValue(3, 3)).toBe(34);
      expect(sel(sheet)).toEqual([[4, 1, 1, 1]]);
      expect(active(sheet)).toEqual([4, 1]);
      expect(sheet.comments.get(4, 1)).toBeFalsy();
      const dialogs = document.querySelectorAll(
        '.gc-designer-dialog, .gc-dialog',
      );
      expect(dialogs.length).toBe(0);
    });
  }
  it('Alt+= IS the AutoSum chord: it types =SUM(...) into the editor without committing', () => {
    const { sheet, root } = host();
    sheet.setSelection(12, 1, 1, 1); // empty cell under the numeric run B1:B12
    press(root, { key: '=', code: 'Equal', keyCode: 187, altKey: true });
    expect(sheet.isEditing()).toBe(true);
    const editor = root.ownerDocument!.querySelector(
      '.gc-cell-editor',
    ) as HTMLTextAreaElement;
    expect(editor.value).toBe('=SUM(B1:B12)'); // trial bar text (`.probe/t157/k13-altsum.mjs`)
    expect(sheet.getValue(12, 1)).toBe(null);
    expect(sheet.getFormula(12, 1)).toBe(null);
    press(editor, { key: 'Enter', keyCode: 13 });
    expect(sheet.getFormula(12, 1)).toBe('SUM(B1:B12)'); // stored upper case
    expect(sheet.getValue(12, 1)).toBe(684);
    expect(active(sheet)).toEqual([13, 1]);
  });
  it('Alt+= over an empty cell with ONLY a LEFT run does nothing (trial)', () => {
    const { sheet, root } = host();
    // Trial fixture (`.probe/t157/k44-comment-link.mjs` F-stage): H4 emptied in the full 12x8 grid —
    // no run above it, the numeric run A4:G4 in its row. The trial leaves the cell alone: the bar
    // keeps the cell text, `isEditing()` false, no formula written. (The RIBBON AutoSum family does
    // accept the left run — TASK 75/108 command measurements, pinned in the designer's commands test.)
    for (let r = 0; r < 12; r++)
      sheet.clear(
        r,
        7,
        1,
        1,
        GC.Spread.Sheets.SheetArea.viewport,
        GC.Spread.Sheets.StorageType.data,
      );
    sheet.setSelection(3, 7, 1, 1); // H4 empty, numbers to its left in the same row
    press(root, { key: '=', code: 'Equal', keyCode: 187, altKey: true });
    expect(sheet.isEditing()).toBe(false); // trial: nothing opens
    expect(sheet.getValue(3, 7)).toBe(null);
    expect(sheet.getFormula(3, 7)).toBe(null);
    expect(active(sheet)).toEqual([3, 7]);
  });
  it('Alt+= on a NON-empty cell does nothing (trial)', () => {
    const { sheet, root } = host();
    sheet.setSelection(4, 1, 1, 1); // filled B5
    press(root, { key: '=', code: 'Equal', keyCode: 187, altKey: true });
    expect(sheet.isEditing()).toBe(false);
    expect(sheet.getValue(4, 1)).toBe(42);
  });
});

describe('TASK 157: Enter on an idle cell walks the selected strip and keeps it (trial)', () => {
  it('whole column (Ctrl+Space): Enter moves the active cell down, the column stays selected', () => {
    const { sheet, root } = host();
    sheet.setSelection(1, 1, 1, 1);
    press(root, { key: ' ', code: 'Space', keyCode: 32, ctrlKey: true });
    expect(sel(sheet)).toEqual([[-1, 1, 200, 1]]);
    press(root, { key: 'Enter', keyCode: 13 });
    expect(active(sheet)).toEqual([2, 1]);
    expect(sel(sheet)).toEqual([[-1, 1, 200, 1]]); // trial keeps the strip
    press(root, { key: 'Enter', keyCode: 13 });
    expect(active(sheet)).toEqual([3, 1]);
    expect(sel(sheet)).toEqual([[-1, 1, 200, 1]]);
  });
  it('whole row (Shift+Space): Enter moves the active cell right, the row stays selected', () => {
    const { sheet, root } = host();
    sheet.setSelection(1, 1, 1, 1);
    press(root, { key: ' ', code: 'Space', keyCode: 32, shiftKey: true });
    expect(sel(sheet)).toEqual([[1, -1, 1, 20]]);
    press(root, { key: 'Enter', keyCode: 13 });
    expect(active(sheet)).toEqual([1, 2]); // trial: Enter walks RIGHT along the selected row
    expect(sel(sheet)).toEqual([[1, -1, 1, 20]]);
  });
  it('a filled block cycles the active cell through it (TASK 106 pin, unchanged)', () => {
    const { sheet, root } = host();
    sheet.setSelection(1, 1, 4, 2);
    press(root, { key: 'Enter', keyCode: 13 });
    expect(active(sheet)).toEqual([2, 1]);
    expect(sel(sheet)).toEqual([[1, 1, 4, 2]]);
  });
  it('the command path commitInputNavigationDown walks the column too', () => {
    const { sheet, root, workbook } = host();
    sheet.setSelection(1, 1, 1, 1);
    press(root, { key: ' ', code: 'Space', keyCode: 32, ctrlKey: true });
    workbook
      .commandManager()
      .execute({ cmd: 'commitInputNavigationDown', sheetName: sheet.name() });
    expect(active(sheet)).toEqual([2, 1]);
    expect(sel(sheet)).toEqual([[-1, 1, 200, 1]]);
  });
});
