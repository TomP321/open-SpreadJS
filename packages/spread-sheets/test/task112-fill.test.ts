// @vitest-environment jsdom
/**
 * TASK 112 (Windows Ctrl+D / Ctrl+R): the trial fills the selection from the top (D) or left
 * (R) cell of the block; formulas move relatively. Paired UI gate:
 * `apps/designer-compare/test/task112-shortcuts.spec.ts` ("Ctrl+D fills down and Ctrl+R fills right").
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const { Workbook } = GC.Spread.Sheets;

// jsdom ships no 2D canvas backend; Workbook only builds its renderer (and interaction)
// when this exists — same shim the t80 rendering-draw tests use.
(globalThis as Record<string, unknown>).CanvasRenderingContext2D ??= class {};
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value(this: HTMLCanvasElement) {
    return new Proxy(
      {},
      { get: () => () => undefined, set: () => true },
    ) as unknown as CanvasRenderingContext2D;
  },
  configurable: true,
});

describe('TASK 112 Ctrl+D / Ctrl+R fill', () => {
  it('fills the block from the top cell with relatively translated formulas', () => {
    const host = document.createElement('div');
    const wb = new Workbook(host);
    const s = wb.getActiveSheet();
    void s._view();
    s.setValue(1, 1, 120);
    s.setValue(2, 1, 90);
    s.setValue(3, 1, 75);
    s.setFormula(9, 1, '=B2*2');
    s.setSelection(9, 1, 3, 1);
    expect(wb.commandManager().execute({ cmd: 'fillDown' })).toBeTruthy();
    expect(
      (s.getFormula(10, 1) ?? '').replace(/^=/, ''),
      'B11 formula follows the source relatively',
    ).toBe('B3*2');
    expect((s.getFormula(11, 1) ?? '').replace(/^=/, '')).toBe('B4*2');
    expect(s.getValue(10, 1)).toBe(180);
    expect(s.getValue(11, 1)).toBe(150);
  });
  it('fills right from the left cell', () => {
    const host = document.createElement('div');
    const wb = new Workbook(host);
    const s = wb.getActiveSheet();
    void s._view();
    s.setValue(9, 0, 'src');
    s.setSelection(9, 0, 1, 3);
    wb.commandManager().execute({ cmd: 'fillRight' });
    expect(s.getValue(9, 1)).toBe('src');
    expect(s.getValue(9, 2)).toBe('src');
  });
  it('undoes a fill as ONE step (trial: one Ctrl+Z clears the whole filled block)', () => {
    const host = document.createElement('div');
    const wb = new Workbook(host);
    const s = wb.getActiveSheet();
    void s._view();
    s.setValue(1, 1, 120);
    s.setValue(2, 1, 90);
    s.setValue(3, 1, 75);
    s.setFormula(9, 1, 'B2*2');
    s.setSelection(9, 1, 3, 1);
    wb.commandManager().execute({ cmd: 'fillDown' });
    expect([s.getValue(10, 1), s.getValue(11, 1)]).toEqual([180, 150]);
    // The fill is a single undo record: one undo clears both filled cells but keeps the source B10.
    const um = wb.undoManager();
    const beforeStack = um.getUndoStack().length;
    expect(um.undo(), 'the fill is undoable').toBe(true);
    expect(um.getUndoStack().length, 'one record consumed').toBe(
      beforeStack - 1,
    );
    expect(
      [s.getValue(10, 1), s.getValue(11, 1)],
      'both filled cells cleared at once',
    ).toEqual([null, null]);
    expect(s.getValue(9, 1), 'the fill source survives').toBe(240);
  });
  it("records a step on a command-level unchanged commit (TASK 139 battery `g1.editCell_sameValue`: the trial records even an identical re-commit — cmds=['editCell'], dStack=1)", () => {
    const host = document.createElement('div');
    const wb = new Workbook(host);
    const s = wb.getActiveSheet();
    void s._view();
    const cm = wb.commandManager(),
      um = wb.undoManager();
    s.setSelection(9, 1, 1, 1);
    cm.execute({
      cmd: 'editCell',
      sheetName: s.name(),
      row: 9,
      col: 1,
      newValue: 'hello',
    });
    expect(um.getUndoStack().length, 'a real edit records one step').toBe(1);
    cm.execute({
      cmd: 'editCell',
      sheetName: s.name(),
      row: 9,
      col: 1,
      newValue: 'hello',
    });
    expect(
      um.getUndoStack().length,
      'the trial records the identical command-level re-commit too',
    ).toBe(2);
    expect(um.undo(), 'and its undo restores the state').toBe(true);
    expect(um.getUndoStack().length).toBe(1);
    // A Date re-commit with the same instant is recorded the same way.
    const d = new Date(2024, 11, 31);
    cm.execute({
      cmd: 'editCell',
      sheetName: s.name(),
      row: 9,
      col: 2,
      newValue: d,
    });
    const n = um.getUndoStack().length;
    cm.execute({
      cmd: 'editCell',
      sheetName: s.name(),
      row: 9,
      col: 2,
      newValue: new Date(2024, 11, 31),
    });
    expect(
      um.getUndoStack().length,
      'the same instant is recorded as a step too',
    ).toBe(n + 1);
  });
});
