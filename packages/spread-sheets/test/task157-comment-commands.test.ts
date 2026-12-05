// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 157 item 5 — the classic-comment core commands, pinned to the 19.2.5 trial answers
 * (`.probe/t157/k45-link-api.mjs`, `k47-comment-commands.mjs`, `k56-ribbon-commands.mjs`):
 *  * `changeComment` answers `false` with no comment at the cell and `false` with an identical text;
 *  * `insertComment` answers undefined headless, changes nothing and records NOTHING (the trial's
 *    undo stack stays empty) — only the Designer menu path (`viaDesigner`) performs the insert;
 *  * `deleteComment` answers undefined when there is nothing to remove (no stack entry) and `true`
 *    when it removed a comment;
 *  * in the trial's UI every comment step lands in `getUndoStack()`
 *    (`["gc.spread.contextMenu.insertComment","changeComment",…,"gc.spread.contextMenu.deleteComment"]`)
 *    and one undo walks exactly one step (k44/k55: text v2 → text → "" → comment gone).
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

const { Workbook } = GC.Spread.Sheets;
stubCanvas2d();

function book(): InstanceType<typeof Workbook> {
  document.body.innerHTML = '<div id="sheet"></div>';
  const element = document.getElementById('sheet')!;
  Object.defineProperties(element, {
    clientWidth: { configurable: true, value: 600 },
    clientHeight: { configurable: true, value: 400 },
  });
  const wb = new Workbook(element);
  wb.getSheet(0).setValue(3, 3, 34);
  wb.undoManager().clear();
  return wb;
}
const run = (
  wb: InstanceType<typeof Workbook>,
  cmd: string,
  extra: Record<string, unknown> = {},
) =>
  wb.commandManager().execute({
    cmd,
    sheetName: wb.getSheet(0).name(),
    row: 3,
    col: 3,
    ...extra,
  });
const stack = (wb: InstanceType<typeof Workbook>) =>
  wb
    .undoManager()
    .getUndoStack()
    .map((x: any) => x.cmd);
const note = (wb: InstanceType<typeof Workbook>) => {
  const c = wb.getSheet(0).getRange(3, 3, 1, 1).comment();
  return c ? c.text() : null;
};

describe('TASK 157: comment commands answer like the trial', () => {
  it('insertComment is inert headless and records nothing (trial D_insertComment / k56 A_plain)', () => {
    const wb = book();
    expect(run(wb, 'insertComment')).toBeFalsy();
    expect(note(wb)).toBe(null);
    expect(stack(wb)).toEqual([]);
  });
  it('deleteComment answers undefined with no comment and records nothing', () => {
    const wb = book();
    expect(run(wb, 'deleteComment')).toBeFalsy();
    expect(stack(wb)).toEqual([]);
  });
  it('changeComment answers false with no comment, and false for an identical text', () => {
    const wb = book();
    expect(run(wb, 'changeComment', { text: 'x' })).toBe(false);
    expect(stack(wb)).toEqual([]);
    wb.getSheet(0).comments.add(3, 3, 'same');
    wb.undoManager().clear();
    expect(run(wb, 'changeComment', { text: 'same' })).toBe(false);
    expect(stack(wb)).toEqual([]);
  });
  it('changeComment with a real new text is undoable under its own name (trial k44 C stack)', () => {
    const wb = book();
    wb.getSheet(0).comments.add(3, 3, 'first');
    wb.undoManager().clear();
    expect(run(wb, 'changeComment', { text: 'second' })).toBe(true);
    expect(note(wb)).toBe('second');
    expect(stack(wb)).toEqual(['changeComment']);
    wb.undoManager().undo();
    expect(note(wb)).toBe('first');
    expect(stack(wb)).toEqual([]);
    wb.undoManager().redo();
    expect(note(wb)).toBe('second');
    expect(stack(wb)).toEqual(['changeComment']);
  });
  it('deleteComment removes and is undone back to the same note (trial k44 C_undo walk)', () => {
    const wb = book();
    wb.getSheet(0).comments.add(3, 3, 'doomed');
    wb.undoManager().clear();
    expect(run(wb, 'deleteComment')).toBe(true);
    expect(note(wb)).toBe(null);
    expect(stack(wb)).toEqual(['deleteComment']);
    wb.undoManager().undo();
    expect(note(wb)).toBe('doomed');
    expect(stack(wb)).toEqual([]);
  });
  it('the Designer menu path (viaDesigner) performs the insert the trial records', () => {
    const wb = book();
    expect(
      run(wb, 'insertComment', {
        viaDesigner: true,
        _historyCmd: 'gc.spread.contextMenu.insertComment',
      }),
    ).toBe(true);
    expect(note(wb)).toBe('');
    expect(stack(wb)).toEqual(['gc.spread.contextMenu.insertComment']);
    wb.undoManager().undo();
    expect(note(wb)).toBe(null);
    expect(stack(wb)).toEqual([]);
  });
});
