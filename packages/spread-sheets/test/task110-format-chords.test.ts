// @vitest-environment jsdom
/* TASK 110 (MacBook workflows, part 5): Ctrl/Cmd+B/I/U format chords and Ctrl/Cmd+arrow data-edge
 * jumps. All expectations measured on the trial (designer-compare ?side=official):
 *  - Ctrl+B on a bold cell makes it normal, on a normal cell bold (per-cell toggle);
 *  - Ctrl+I toggles italic; Ctrl+U toggles ONLY the underline bit of the decoration mask
 *    (lineThrough stays: 2 -> 3 -> 2);
 *  - Ctrl/Cmd+Right from a filled run lands on the first empty cell past it; from an empty cell it
 *    runs over the empty stretch and lands on the LAST empty cell before the next filled one (or the
 *    sheet edge); Ctrl+Shift+chord extends the selection to the landing cell;
 *  - the command modifier is platform-mapped (Windows/Linux Ctrl, macOS Cmd) and the foreign
 *    modifier chord is ignored (Mac-simulated page: Ctrl+B does nothing).
 * The trial's page probe: (2,0) with data in C..G2 -> Ctrl+Right -> (2,5); again -> (2,19) (edge);
 * Ctrl+Shift+Left from (2,19) -> selection [2,5,1,15]. */
import { afterEach, describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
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

function host() {
  document.body.innerHTML = '<div id="sheet"></div>';
  const element = document.getElementById('sheet')!;
  Object.defineProperties(element, {
    clientWidth: { configurable: true, value: 600 },
    clientHeight: { configurable: true, value: 400 },
  });
  const workbook = new Workbook(element);
  const sheet = workbook.getSheet(0);
  const view = workbook._renderer()!;
  Object.defineProperties(view.root, {
    clientWidth: { configurable: true, value: 600 },
    clientHeight: { configurable: true, value: 400 },
  });
  view.layout();
  view.computeSlots();
  const chord = (
    key: string,
    keyCode: number,
    opts: { ctrl?: boolean; shift?: boolean; meta?: boolean } = {},
  ): void => {
    view.root.dispatchEvent(
      new KeyboardEvent('keydown', {
        key,
        keyCode,
        bubbles: true,
        cancelable: true,
        ctrlKey: !!opts.ctrl,
        shiftKey: !!opts.shift,
        metaKey: !!opts.meta,
      }),
    );
  };
  const format = (
    row = sheet.getActiveRowIndex(),
    col = sheet.getActiveColumnIndex(),
  ) => {
    const style = (sheet.getStyle(row, col) ?? {}) as {
      fontWeight?: string;
      fontStyle?: string;
      textDecoration?: number;
    };
    return [
      style.fontWeight ?? null,
      style.fontStyle ?? null,
      Number(style.textDecoration ?? 0),
    ];
  };
  return { workbook, sheet, view, chord, format };
}

describe('TASK 110: Ctrl/Cmd+B/I/U format chords (trial-measured)', () => {
  it('Ctrl+B / Ctrl+I toggle the active cell; Ctrl+B toggles bold OFF on a bold cell', () => {
    const { sheet, chord, format } = host();
    sheet.setValue(0, 0, 'a');
    sheet.setActiveCell(0, 0);
    expect(format()).toEqual([null, null, 0]);
    chord('b', 66, { ctrl: true });
    expect(format()[0]).toBe('bold');
    chord('b', 66, { ctrl: true });
    expect(format()[0]).toBe('normal');
    chord('i', 73, { ctrl: true });
    expect(format()[1]).toBe('italic');
    chord('i', 73, { ctrl: true });
    expect(format()[1]).toBe('normal');
  });

  it('Ctrl+U toggles only the underline bit and keeps lineThrough (2 -> 3 -> 2)', () => {
    const { sheet, chord, format } = host();
    sheet.setValue(0, 0, 'a');
    // TASK 134 (`A.setStyle_plain`): the trial (and now ours) ignores a plain record —
    // pass a real `Style` instance like an app would.
    sheet.setStyle(
      0,
      0,
      Object.assign(new GC.Spread.Sheets.Style(), { textDecoration: 2 }),
    );
    sheet.setActiveCell(0, 0);
    chord('u', 85, { ctrl: true });
    expect(format()[2]).toBe(3);
    chord('u', 85, { ctrl: true });
    expect(format()[2]).toBe(2);
  });

  it('the chord applies to every cell of a multi-cell selection', () => {
    const { sheet, chord, format } = host();
    for (let r = 0; r < 2; r++)
      for (let c = 0; c < 2; c++) sheet.setValue(r, c, `${r}${c}`);
    sheet.setSelection(0, 0, 2, 2);
    chord('b', 66, { ctrl: true });
    for (let r = 0; r < 2; r++)
      for (let c = 0; c < 2; c++) expect(format(r, c)[0]).toBe('bold');
  });

  it('Ctrl+B is undoable (trial: Ctrl+Z after Ctrl+B restores the style)', () => {
    const { sheet, workbook, chord, format } = host();
    sheet.setValue(0, 0, 'a');
    sheet.setActiveCell(0, 0);
    chord('b', 66, { ctrl: true });
    expect(format()[0]).toBe('bold');
    expect(workbook.undoManager().undo()).toBe(true);
    expect(format()[0]).toBe(null); // the cell was unstyled before the chord — undo restores that
  });

  it('macOS page: Cmd+B fires, Ctrl+B is ignored (foreign-modifier guard, TASK 107 rule)', () => {
    setPlatform('MacIntel');
    const { sheet, chord, format } = host();
    sheet.setValue(0, 0, 'a');
    sheet.setActiveCell(0, 0);
    chord('b', 66, { ctrl: true });
    expect(format()[0]).toBe(null);
    chord('b', 66, { meta: true });
    expect(format()[0]).toBe('bold');
  });
});

describe('TASK 110: Ctrl/Cmd+arrow data-edge jumps (trial-measured)', () => {
  const setup = (): ReturnType<typeof host> => {
    const h = host();
    for (let c = 0; c < 5; c++) h.sheet.setValue(2, c, 'd' + c);
    h.sheet.setActiveCell(2, 0);
    return h;
  };

  it('Ctrl+Right lands on the edge of the filled run, then jumps to the sheet edge (no more data)', () => {
    const { sheet, chord } = setup();
    chord('ArrowRight', 39, { ctrl: true });
    expect([sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()]).toEqual([
      2, 4,
    ]);
    chord('ArrowRight', 39, { ctrl: true });
    expect([sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()]).toEqual([
      2, 19,
    ]);
  });

  it('Ctrl+Left from the empty right edge lands on the first filled cell back', () => {
    const { sheet, chord } = setup();
    chord('ArrowRight', 39, { ctrl: true });
    chord('ArrowRight', 39, { ctrl: true }); // (2,19)
    chord('ArrowLeft', 37, { ctrl: true });
    expect([sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()]).toEqual([
      2, 4,
    ]);
  });

  it('Ctrl+Shift+Left from the right edge extends the selection to the landing cell', () => {
    const { sheet, chord } = setup();
    chord('ArrowRight', 39, { ctrl: true });
    chord('ArrowRight', 39, { ctrl: true }); // (2,19)
    chord('ArrowLeft', 37, { ctrl: true, shift: true });
    const range = sheet.getSelections().at(-1)!;
    expect([range.row, range.col, range.rowCount, range.colCount]).toEqual([
      2, 4, 1, 16,
    ]);
  });

  it('a second Ctrl+chord inside the block moves the active to the block edge (trial: stays at the edge)', () => {
    const { sheet, chord } = setup();
    chord('ArrowRight', 39, { ctrl: true });
    chord('ArrowRight', 39, { ctrl: true });
    chord('ArrowLeft', 37, { ctrl: true, shift: true }); // block [2,4,1,16], active (2,4)
    chord('ArrowLeft', 37, { ctrl: true });
    expect([sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()]).toEqual([
      2, 4,
    ]);
  });

  it('Ctrl+Right jumps over an empty gap to the first filled cell of the next run (trial 4 -> 10)', () => {
    const { sheet, chord } = host();
    for (let c = 1; c <= 4; c++) sheet.setValue(9, c, 'a' + c);
    for (let c = 10; c <= 12; c++) sheet.setValue(9, c, 'b' + c);
    sheet.setActiveCell(9, 4);
    chord('ArrowRight', 39, { ctrl: true });
    expect([sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()]).toEqual([
      9, 10,
    ]);
    chord('ArrowRight', 39, { ctrl: true });
    expect([sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()]).toEqual([
      9, 12,
    ]);
  });

  it('Ctrl+Down jumps down a filled column run to its last filled cell', () => {
    const { sheet, chord } = setup();
    sheet.setValue(3, 2, 'x');
    sheet.setActiveCell(2, 2);
    chord('ArrowDown', 40, { ctrl: true });
    expect([sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()]).toEqual([
      3, 2,
    ]);
  });

  it('macOS page: Cmd+Right jumps, Ctrl+Right is ignored', () => {
    setPlatform('MacIntel');
    const h = setup();
    h.chord('ArrowRight', 39, { ctrl: true });
    expect([
      h.sheet.getActiveRowIndex(),
      h.sheet.getActiveColumnIndex(),
    ]).toEqual([2, 0]);
    h.chord('ArrowRight', 39, { meta: true });
    expect([
      h.sheet.getActiveRowIndex(),
      h.sheet.getActiveColumnIndex(),
    ]).toEqual([2, 4]);
  });
});
