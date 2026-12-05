// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 139 — undo/redo parity through the DESIGNER command layer. Measured with the dev battery
 * `apps/designer-compare/src/t139-dsn.ts` on `?side=official` and `?side=ours` (fresh Designer page
 * per case, `?platform=win`), dumps `.probe/t139/dsn-<case>-{official,ours}.json`; every assertion
 * cites its battery key. The Designer commands run exactly as the battery runs them:
 * `designer.getCommand(name).execute(designer, name, {}, {})`, then
 * `workbook.undoManager().undo()/redo()` while the JSON + stack are compared.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { Designer } from '../lib/main.ts';
import { stubCanvas2d } from './canvas-stub.js';

function mountDesigner(): any {
  stubCanvas2d();
  (globalThis as any).ResizeObserver ??= class {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  };
  const host = document.createElement('div');
  document.body.appendChild(host);
  const d = new Designer(host) as any;
  const wb = d.getWorkbook();
  const sh = wb.getActiveSheet();
  sh.name('Data');
  sh.setArray(0, 0, [
    ['Region', 'Q1', 'Q2'],
    ['North', 120, 135],
    ['South', 90, 105],
  ]);
  sh.setFormula(3, 1, '=SUM(B2:B3)');
  wb.undoManager().clear();
  return { d, wb, sh };
}

const cmds = (wb: any) =>
  wb
    .undoManager()
    .getUndoStack()
    .map((x: any) => x.cmd);
const run = (d: any, name: string): any =>
  d.getCommand(name).execute(d, name, {}, {});

describe('TASK 139 Designer undo bridge (battery dsn.*)', () => {
  let mounted: any;
  afterEach(() => {
    mounted?.d?.destroy?.();
    mounted = undefined;
  });

  it('records the row/column insert and delete commands under the trial context-menu names, and reports nothing on undo/redo (battery dsn.insertRows official cmds=["gc.spread.contextMenu.insertRows"], stepRets [null,null,null,true])', () => {
    mounted = mountDesigner();
    const { d, wb, sh } = mounted;
    sh.setActiveCell(1, 0);
    sh.setSelection(1, 0, 1, 1);
    expect(run(d, 'insertSheetRows')).toBeUndefined();
    expect(sh.getRowCount()).toBe(201);
    expect(sh.getValue(2, 0)).toBe('North');
    expect(cmds(wb)).toEqual(['gc.spread.contextMenu.insertRows']);
    const um = wb.undoManager();
    expect(um.undo()).toBeUndefined();
    expect(sh.getRowCount()).toBe(200);
    expect(sh.getValue(1, 0)).toBe('North');
    expect(um.redo()).toBeUndefined();
    expect(sh.getValue(2, 0)).toBe('North');
    expect(um.undo()).toBeUndefined();
    // The empty stack replays with `true` (battery `g4.undo_on_empty`).
    expect(um.undo()).toBe(true);
  });
  it('one undo reverses a row insert that shifted a table (battery dsn.insertRows_table official stepRets [null,null,null,true], step0 `dBase` empty): the compound shift is ONE undo step', () => {
    mounted = mountDesigner();
    const { d, wb, sh } = mounted;
    sh.setArray(2, 0, [
      ['a', 'b'],
      [1, 2],
      [3, 4],
    ]);
    sh.tables.add('MyTable', 2, 0, 4, 2, 'TableStyleLight1');
    const rowOf = () => (sh.toJSON().tables as { row: number }[])[0].row;
    expect(rowOf()).toBe(2);
    sh.setActiveCell(1, 0);
    sh.setSelection(1, 0, 1, 1);
    run(d, 'insertSheetRows');
    expect(sh.getRowCount()).toBe(201);
    expect(rowOf()).toBe(3);
    expect(wb.undoManager().getUndoStack()).toHaveLength(1);
    wb.undoManager().undo();
    expect(sh.getRowCount()).toBe(200);
    expect(rowOf()).toBe(2);
    expect(sh.getValue(2, 0)).toBe('a');
  });
  it('`hideRows` is the measured exception: its undo reports true, its redo nothing (battery dsn.hideRows official cmds=["Designer.hideRows"], stepRets [true,null,true,true])', () => {
    mounted = mountDesigner();
    const { d, wb, sh } = mounted;
    sh.setActiveCell(1, 0);
    sh.setSelection(1, 0, 1, 1);
    expect(run(d, 'hideRows')).toBeUndefined();
    // TASK 144 (battery `insertSheetColumns` proved the array shape): the live `toJSON()` keeps a
    // HOLE for the unset slot 0 (the file format spells it `null` only after JSON.stringify).
    expect(sh.toJSON().rows).toEqual([undefined, { visible: false }]);
    expect(Object.hasOwn(sh.toJSON().rows as unknown[], '0')).toBe(false);
    expect(cmds(wb)).toEqual(['Designer.hideRows']);
    const um = wb.undoManager();
    expect(um.undo()).toBe(true);
    expect(sh.toJSON().rows).toBeUndefined();
    expect(um.redo()).toBeUndefined();
    // The redo RESTORES a serialised snapshot: the wire spells the unset slot `null` and a
    // loaded `null` member re-serialises as `null` (TASK 144 `markLoadedNull` round trip) —
    // unlike the LIVE hole the first command leaves.
    expect(sh.toJSON().rows).toEqual([null, { visible: false }]);
    expect(um.undo()).toBe(true);
    expect(um.undo()).toBe(true);
  });
  it('`deleteCells` opens its dialog, changes nothing, records nothing and resolves to an empty record (battery dsn.deleteCells official `run.ret={}`, after diff [], cmds [])', () => {
    mounted = mountDesigner();
    const { d, wb, sh } = mounted;
    sh.setValue(1, 0, 'gone');
    sh.setActiveCell(1, 0);
    sh.setSelection(1, 0, 1, 1);
    const base = JSON.stringify(wb.toJSON());
    expect(run(d, 'deleteCells')).toEqual({});
    expect(JSON.stringify(wb.toJSON())).toBe(base);
    expect(wb.undoManager().getUndoStack()).toHaveLength(0);
    expect(wb.undoManager().undo()).toBe(true);
    expect(sh.getValue(1, 0)).toBe('gone');
    d.closeDialog?.('deleteCellsDialogTemplate', false);
  });
  it('hosts the cell-edit commit under the CORE `editCell` command — the Designer installs no override (battery ui.type_enter official cmds=["editCell"])', () => {
    mounted = mountDesigner();
    const { wb, sh } = mounted;
    wb.commandManager().execute({
      cmd: 'editCell',
      sheetName: sh.name(),
      row: 5,
      col: 5,
      newValue: '123',
    });
    expect(cmds(wb)).toEqual(['editCell']);
    // TASK 155 item 1 (probe `.probe/t155/battery-z.js`, `final15.json` `undo_redo_text`, official
    // side): a TEXT `newValue` without the `autoFormat` option is parsed like typing — the trial
    // answers the NUMBER 123 ("123"). The recorded value here used to be our own pre-155 string.
    expect(sh.getValue(5, 5)).toBe(123);
    expect(sh.getText(5, 5)).toBe('123');
    wb.undoManager().undo();
    expect(sh.getValue(5, 5)).toBeNull();
  });
  it('the ribbon Undo/Redo commands resolve to an empty record (battery ui.ribbon_undo official `step0.ribbon:undo.ret={}` / `step1.ribbon:redo.ret={}`)', () => {
    mounted = mountDesigner();
    const { d, wb, sh } = mounted;
    wb.commandManager().execute({
      cmd: 'editCell',
      sheetName: sh.name(),
      row: 6,
      col: 6,
      newValue: '45',
    });
    expect(run(d, 'undo')).toEqual({});
    expect(sh.getValue(6, 6)).toBeNull();
    expect(run(d, 'redo')).toEqual({});
    // TASK 155 item 1: the redo replays the PARSED value (trial `undo_redo_text`: 123 -> null -> 123).
    expect(sh.getValue(6, 6)).toBe(45);
    expect(sh.getText(6, 6)).toBe('45');
  });
});
