// @vitest-environment jsdom
/**
 * TASK 139: the undo entries the hosted UI commands record, compared with the trial. Measured by the
 * Designer battery `apps/designer-compare/src/t139-dsn.ts` (`?side=official` vs `?side=ours`,
 * `?platform=win`, dumps `.probe/t139/dsn-ui.<name>-{official,ours}.json`). The cases are driven
 * here through the COMMAND API (the commands the chords dispatch), not through keys.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import type { Interaction } from '../lib/interaction.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

const { Workbook } = GC.Spread.Sheets;
type Sheet = InstanceType<typeof GC.Spread.Sheets.Worksheet>;
stubCanvas2d();

type ViewLike = { interaction?: unknown };
function attached(): {
  wb: InstanceType<typeof Workbook>;
  sheet: Sheet;
  interaction: Interaction;
} {
  const host = document.createElement('div');
  Object.defineProperties(host, {
    clientWidth: { configurable: true, value: 640 },
    clientHeight: { configurable: true, value: 480 },
  });
  document.body.append(host);
  const wb = new Workbook(host);
  const sheet = wb.getActiveSheet();
  const view = sheet._view() as unknown as ViewLike | undefined;
  return { wb, sheet, interaction: view!.interaction as Interaction };
}
const cmds = (wb: InstanceType<typeof Workbook>) =>
  wb
    .undoManager()
    .getUndoStack()
    .map((x) => (x as { cmd?: string }).cmd);

function clipboardEvent(
  type: string,
  data: Record<string, string> = {},
): Event {
  const store = new Map<string, string>(Object.entries(data));
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'clipboardData', {
    value: {
      setData: (t: string, v: string) => void store.set(t, v),
      getData: (t: string) => store.get(t) ?? '',
    },
  });
  return event;
}

describe('TASK 139 hosted UI command undo entries', () => {
  it('the Ctrl+D fill command records the trial entry name `copyCellDown` and undoes the block as one step (battery ui.ctrl_d_fill: official cmds=["copyCellDown"], stepRets [true,true,true,true])', () => {
    const { wb, sheet } = attached();
    sheet.setValue(6, 6, 7);
    sheet.setSelection(6, 6, 3, 1);
    expect(
      wb.commandManager().execute({ cmd: 'fillDown', sheetName: sheet.name() }),
    ).toBe(true);
    expect([6, 7, 8].map((r) => sheet.getValue(r, 6))).toEqual([7, 7, 7]);
    expect(cmds(wb)).toEqual(['copyCellDown']);
    const um = wb.undoManager();
    expect(um.undo()).toBe(true);
    expect([6, 7, 8].map((r) => sheet.getValue(r, 6))).toEqual([7, null, null]);
    expect(um.redo()).toBe(true);
    expect([6, 7, 8].map((r) => sheet.getValue(r, 6))).toEqual([7, 7, 7]);
    expect(um.undo()).toBe(true);
    expect(um.undo()).toBe(true);
    expect([6, 7, 8].map((r) => sheet.getValue(r, 6))).toEqual([7, null, null]);
  });
  it('the Ctrl+B chord command is registered under the trial name `setCellBold` (battery ui.ctrl_b_bold: official cmds=["setCellBold"])', () => {
    const { wb, sheet } = attached();
    sheet.setValue(6, 6, 'bold me');
    sheet.setSelection(6, 6, 1, 2);
    expect(wb.commandManager().shortcuts.get('66:1:0:0:0')).toBe('setCellBold');
    expect(
      wb
        .commandManager()
        .execute({ cmd: 'setCellBold', sheetName: sheet.name() }),
    ).toBe(true);
    expect([6, 6].map((c) => sheet.getActualStyle(6, c).fontWeight)).toEqual([
      'bold',
      'bold',
    ]);
    expect(cmds(wb)).toEqual(['setCellBold']);
    const um = wb.undoManager();
    expect(um.undo()).toBe(true);
    expect(
      [6, 7].map(
        (c) =>
          (sheet.getActualStyle(6, c) as { fontWeight?: string }).fontWeight ??
          null,
      ),
    ).toEqual([null, null]);
    expect(um.redo()).toBe(true);
    expect(sheet.getActualStyle(6, 6).fontWeight).toBe('bold');
  });
  it('the Delete chord dispatches the trial\'s `clearValues` command name (battery ui.delete_key: official cmds=["clearValues"], stepRets [true,true,true,true])', () => {
    const { wb, sheet } = attached();
    sheet.setValue(6, 6, 'a');
    sheet.setValue(6, 7, 'b');
    sheet.setSelection(6, 6, 1, 2);
    expect(wb.commandManager().shortcuts.get('46:0:0:0:0')).toBe('clearValues');
    expect(
      wb.commandManager().execute({
        cmd: 'clearValues',
        sheetName: sheet.name(),
        ranges: [new GC.Spread.Sheets.Range(6, 6, 1, 2)],
      }),
    ).toBe(true);
    expect([sheet.getValue(6, 6), sheet.getValue(6, 7)]).toEqual([null, null]);
    expect(cmds(wb)).toEqual(['clearValues']);
    const um = wb.undoManager();
    expect(um.undo()).toBe(true);
    expect([sheet.getValue(6, 6), sheet.getValue(6, 7)]).toEqual(['a', 'b']);
    expect(um.redo()).toBe(true);
    expect(um.undo()).toBe(true);
    expect(um.undo()).toBe(true);
    expect([sheet.getValue(6, 6), sheet.getValue(6, 7)]).toEqual(['a', 'b']);
  });
  it('a copy + paste over a range records ONE `clipboardPaste` step whose redo reports nothing (batteries ui.copy_paste_block / ui.paste_over_range: official cmds=["clipboardPaste"], stepRets [true,null,true,true])', () => {
    const { wb, sheet, interaction } = attached();
    sheet.setValue(6, 6, 'cp1');
    sheet.setValue(6, 7, 12);
    sheet.setSelection(6, 6, 1, 2);
    interaction.keyboardSink.dispatchEvent(clipboardEvent('copy'));
    sheet.setSelection(10, 10, 1, 1);
    interaction.keyboardSink.dispatchEvent(
      clipboardEvent('paste', { 'text/plain': 'cp1\t12\n' }),
    );
    expect([sheet.getValue(10, 10), sheet.getValue(10, 11)]).toEqual([
      'cp1',
      12,
    ]);
    expect(cmds(wb)).toEqual(['clipboardPaste']);
    const um = wb.undoManager();
    expect(um.undo()).toBe(true);
    expect([sheet.getValue(10, 10), sheet.getValue(10, 11)]).toEqual([
      null,
      null,
    ]);
    expect(um.redo()).toBeUndefined();
    expect([sheet.getValue(10, 10), sheet.getValue(10, 11)]).toEqual([
      'cp1',
      12,
    ]);
    expect(um.undo()).toBe(true);
    expect(um.undo()).toBe(true);
    expect([sheet.getValue(10, 10), sheet.getValue(10, 11)]).toEqual([
      null,
      null,
    ]);
  });
});
