// @vitest-environment jsdom
/*
 * TASK 139b — the merge of TASK 138 (Windows keyboard/edit-commit parity) and TASK 139 (undo/redo
 * parity) on the Designer branch. Each test pins one behaviour the two tasks disagreed about (or
 * that only the merged code can produce) and cites the measurement that settles it: the paired
 * batteries (`?side=official` vs `?side=ours`, same script) and the fresh probes written for this
 * merge — `.probe/t139b/t138-{official,ours}.json` (the TASK 138 keyboard keys re-run),
 * `.probe/t139b/fill-official.json`, `.probe/t139b/ctrld-keys-official.json`,
 * `.probe/t139/dsn-ui.type_enter*-official.json`, `.probe/t139/batt0-official.json`.
 *  - The trial's edit commit is TWO writes (TASK 138): value first, then the cell's automatic-format
 *    marker; the marker exists whenever the commit handed the trial TEXT — the hosted editor always
 *    does (a typed number gets an empty `autoFormatter` too), a command-level number does not
 *    (TASK 139 `g1.editCell_number`).
 *  - `undo` rolls them back in the same reverse order and answers with the style `CellChanged` first,
 *    then the value's `CellChanged` + `ValueChanged` (probe `t138-official.json` `e-undo`).
 *  - The trial's fill (Ctrl+D / Ctrl+R and the `fill` command) stores the source's RESOLVED style on
 *    every target, and a one-row / one-column selection takes its source from OUTSIDE the block.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

const { Workbook, Range, Style, Events, Fill } = GC.Spread.Sheets;
type Work = InstanceType<typeof Workbook>;
type Sheet = InstanceType<typeof GC.Spread.Sheets.Worksheet>;
type CellJson = Record<string, unknown>;
const at = (k: string): number =>
  (Fill.AutoFillType as unknown as Record<string, number>)[k];
const sheetJson = (wb: Work, name = 'Sheet1'): Record<string, unknown> =>
  (
    wb.toJSON() as unknown as {
      sheets: Record<string, Record<string, unknown>>;
    }
  ).sheets[name];
const cellJson = (wb: Work, row: number, col: number): CellJson | undefined => {
  const table = (sheetJson(wb).data as Record<string, unknown> | undefined)
    ?.dataTable as Record<string, Record<string, CellJson>> | undefined;
  return table?.[String(row)]?.[String(col)];
};

function attached(): { wb: Work; sheet: Sheet; root: HTMLElement } {
  stubCanvas2d();
  document.body.innerHTML = '<div id="sheet"></div>';
  const host = document.getElementById('sheet')!;
  Object.defineProperties(host, {
    clientWidth: { configurable: true, value: 640 },
    clientHeight: { configurable: true, value: 480 },
  });
  const wb = new Workbook(host);
  return { wb, sheet: wb.getActiveSheet(), root: host };
}

describe('TASK 139b: the editCell commit is two writes, the undo rolls them back in reverse', () => {
  it('a TEXT commit writes the automatic-format marker (`e-type-*-commit` + `g1.editCell_value`)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0);
    sh.setValue(1, 1, 'old');
    const fired: string[] = [];
    sh.bind(Events.CellChanged, (_s, e) => {
      const ev = e as { row?: number; col?: number };
      fired.push(`CC:${ev.row},${ev.col}`);
    });
    sh.bind(Events.ValueChanged, (_s, e) => {
      const ev = e as { row?: number; col?: number };
      fired.push(`VC:${ev.row},${ev.col}`);
    });
    expect(
      wb.commandManager().execute({
        cmd: 'editCell',
        sheetName: sh.name(),
        row: 1,
        col: 1,
        newValue: 'hello',
      }),
    ).toBe(true);
    // Probe `t138-official.json` `e-type-text-commit`: `CellChanged → ValueChanged → CellChanged`,
    // the second one the marker the trial writes into its Style's private `_autoFormatter` slot.
    expect(fired).toEqual(['CC:1,1', 'VC:1,1', 'CC:1,1']);
    expect(
      (sh.getStyle(1, 1) as { _autoFormatter?: unknown })._autoFormatter,
    ).toEqual({});
    expect(cellJson(wb, 1, 1)).toMatchObject({
      value: 'hello',
      style: { autoFormatter: {} },
    });
  });
  it('the undo answers with the style `CellChanged` BEFORE the value pair (probe `t138-official.json` `e-undo`)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0);
    sh.setValue(1, 1, 'old');
    wb.commandManager().execute({
      cmd: 'editCell',
      sheetName: sh.name(),
      row: 1,
      col: 1,
      newValue: 'hello',
    });
    const fired: string[] = [];
    sh.bind(Events.CellChanged, (_s, e) => {
      const ev = e as { row?: number; col?: number };
      fired.push(`CC:${ev.row},${ev.col}`);
    });
    sh.bind(Events.ValueChanged, (_s, e) => {
      const ev = e as { row?: number; col?: number };
      fired.push(`VC:${ev.row},${ev.col}`);
    });
    expect(wb.undoManager().undo()).toBe(true);
    // The measured undo sequence: `CellChanged` (the style) → `CellChanged` + `ValueChanged` (the value).
    expect(fired).toEqual(['CC:1,1', 'CC:1,1', 'VC:1,1']);
    // TASK 139 (`g1.editCell_value` `u1`): the pre-edit record is restored EXACTLY — no marker left.
    expect(cellJson(wb, 1, 1)).toEqual({ value: 'old' });
  });
  it('a command-level NUMBER commit stays style-free and its undo is one pair (`g1.editCell_number`)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0);
    sh.setValue(0, 0, 1);
    const fired: string[] = [];
    sh.bind(Events.CellChanged, (_s, e) => {
      const ev = e as { row?: number; col?: number };
      fired.push(`CC:${ev.row},${ev.col}`);
    });
    sh.bind(Events.ValueChanged, () => fired.push('VC'));
    wb.commandManager().execute({
      cmd: 'editCell',
      sheetName: sh.name(),
      row: 0,
      col: 0,
      newValue: 42,
    });
    expect(fired).toEqual(['CC:0,0', 'VC']);
    expect(cellJson(wb, 0, 0)).toEqual({ value: 42 });
    fired.length = 0;
    wb.undoManager().undo();
    expect(fired).toEqual(['CC:0,0', 'VC']);
  });
  it('the hosted editor commits a typed NUMBER with the marker too (probe `t138-official.json` `e-type-commit-enter`)', () => {
    const { wb, sheet } = attached();
    sheet.setValue(1, 1, 120);
    sheet.setActiveCell(1, 1);
    sheet.startEdit(true, '77');
    sheet.endEdit();
    // Measured: value 77 and `style.autoFormatter = {}`, i.e. the marker exists for a typed number;
    // it carries the text's cached pattern only when the parser recognised one (`e-type-date-commit`).
    expect(sheet.getValue(1, 1)).toBe(77);
    expect(cellJson(wb, 1, 1)).toMatchObject({
      value: 77,
      style: { autoFormatter: {} },
    });
    expect(
      (sheet.getStyle(1, 1) as { _autoFormatter?: unknown })._autoFormatter,
    ).toEqual({});
  });
  it('an unchanged commit closes the editor without dispatching `editCell` (`ui.type_enter_same`)', () => {
    const { wb, sheet } = attached();
    sheet.setValue(5, 5, 123);
    sheet.setActiveCell(5, 5);
    const before = JSON.stringify(wb.toJSON());
    sheet.startEdit(true, '123');
    sheet.endEdit();
    // Official `dsn-ui.type_enter_same`: `after.dJson []`, undo stack empty — the trial's editor
    // pre-checks the committed text; the suppression is NOT in the command (TASK 139 `g1.editCell_sameValue`).
    expect(JSON.stringify(wb.toJSON())).toBe(before);
    expect(wb.undoManager().canUndo()).toBe(false);
  });
  it('the command level records even an identical re-commit and the undo drops its marker (`g1.editCell_sameValue`)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0);
    sh.setValue(0, 0, 'same');
    expect(
      wb.commandManager().execute({
        cmd: 'editCell',
        sheetName: sh.name(),
        row: 0,
        col: 0,
        newValue: 'same',
      }),
    ).toBe(true);
    expect(wb.undoManager().getUndoStack()).toHaveLength(1);
    expect(cellJson(wb, 0, 0)).toMatchObject({
      value: 'same',
      style: { autoFormatter: {} },
    });
    expect(wb.undoManager().undo()).toBe(true);
    expect(cellJson(wb, 0, 0)).toEqual({ value: 'same' });
  });
  it('undo/redo restore the selection and active cell the commit ran with (`ui.type_enter`)', () => {
    const { wb, sheet } = attached();
    sheet.setActiveCell(5, 5);
    sheet.setSelection(5, 5, 1, 1);
    sheet.startEdit(true, '123');
    sheet.endEdit();
    sheet.setActiveCell(6, 5); // what Enter does after a commit (TASK 138 navigation)
    sheet.setSelection(6, 5, 1, 1);
    expect(wb.undoManager().undo()).toBe(true);
    // Official `dsn-ui.type_enter` step0: `activeRow 6 → 5`, `selections.0.row 6 → 5`, cell record gone.
    expect([sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()]).toEqual([
      5, 5,
    ]);
    expect(
      sheet.getSelections().map((r) => [r.row, r.col, r.rowCount, r.colCount]),
    ).toEqual([[5, 5, 1, 1]]);
    expect(cellJson(wb, 5, 5)).toBeUndefined();
    expect(wb.undoManager().redo()).toBe(true);
    expect(cellJson(wb, 5, 5)).toMatchObject({
      value: 123,
      style: { autoFormatter: {} },
    });
    expect([sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()]).toEqual([
      5, 5,
    ]);
  });
});

describe('TASK 139b: the fill stores the RESOLVED style (TASK 138 rule, `fill`/`dragDrop` commands)', () => {
  const fill = (wb: Work, sheet: Sheet, autoFillType: number): void => {
    wb.commandManager().execute({
      cmd: 'fill',
      sheetName: sheet.name(),
      startRange: new Range(0, 0, 2, 1),
      fillRange: new Range(2, 0, 3, 1),
      fillDirection: Fill.FillDirection.down,
      autoFillType,
    });
  };
  it('copyCells copies the source resolved style onto every target (probe `fill-official.json` `copyCells`)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0);
    sh.setValue(0, 0, 1);
    sh.setValue(1, 0, 2);
    fill(wb, sh, at('copyCells'));
    // The trial writes `hAlign:3, vAlign:0, themeFont:'Body', imeMode:1` even though the source
    // stores no style of its own — the style the source cell PAINTS with.
    expect(cellJson(wb, 2, 0)).toMatchObject({
      value: 1,
      style: { hAlign: 3, vAlign: 0, themeFont: 'Body', imeMode: 1 },
    });
    expect(cellJson(wb, 4, 0)).toMatchObject({
      value: 1,
      style: { hAlign: 3, vAlign: 0, themeFont: 'Body', imeMode: 1 },
    });
  });
  it('the resolved style wins over an inherited row style (probe `copyCellsRowStyle`, `e-ctrl-d`)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0);
    sh.setValue(0, 0, 1);
    sh.setStyle(0, -1, new Style({ vAlign: 1 }));
    wb.commandManager().execute({
      cmd: 'fill',
      sheetName: sh.name(),
      startRange: new Range(0, 0, 1, 1),
      fillRange: new Range(1, 0, 2, 1),
      fillDirection: Fill.FillDirection.down,
      autoFillType: at('copyCells'),
    });
    // Probe `fill-official.json` `copyCellsRowStyle`: the source's row-level center travels as a
    // stored member of the target's style, together with the resolved align/theme members.
    expect(cellJson(wb, 1, 0)).toMatchObject({
      value: 1,
      style: { vAlign: 1, hAlign: 3, themeFont: 'Body' },
    });
    expect((sh.getActualStyle(1, 0) as { vAlign?: number }).vAlign).toBe(1);
  });
  it('fillSeries and fillFormattingOnly write it too, fillWithoutFormatting does not', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0);
    sh.setValue(0, 0, 1);
    sh.setValue(1, 0, 2);
    fill(wb, sh, at('fillSeries'));
    expect(cellJson(wb, 2, 0)).toMatchObject({
      value: 3,
      style: { hAlign: 3, vAlign: 0, themeFont: 'Body' },
    });
    const wb2 = new Workbook(),
      sh2 = wb2.getSheet(0);
    sh2.setValue(0, 0, 1);
    sh2.setValue(1, 0, 2);
    wb2.commandManager().execute({
      cmd: 'fill',
      sheetName: sh2.name(),
      startRange: new Range(1, 0, 1, 1),
      fillRange: new Range(2, 0, 1, 1),
      fillDirection: Fill.FillDirection.down,
      autoFillType: at('fillFormattingOnly'),
    });
    // Probe `fill-official.json` `formattingOnly`: an UNSTYLED source still puts the resolved style on the target.
    expect(cellJson(wb2, 2, 0)).toMatchObject({
      style: { hAlign: 3, vAlign: 0, themeFont: 'Body', imeMode: 1 },
    });
    const wb3 = new Workbook(),
      sh3 = wb3.getSheet(0);
    sh3.setValue(0, 0, 1);
    sh3.setValue(1, 0, 2);
    wb3.commandManager().execute({
      cmd: 'fill',
      sheetName: sh3.name(),
      startRange: new Range(0, 0, 2, 1),
      fillRange: new Range(2, 0, 3, 1),
      fillDirection: Fill.FillDirection.down,
      autoFillType: at('fillWithoutFormatting'),
    });
    // Probe `fill-official.json` `withoutFormatting`: the trial detects the series and writes NO style.
    expect([2, 3, 4].map((r) => sh3.getValue(r, 0))).toEqual([3, 4, 5]);
    expect(cellJson(wb3, 2, 0)).toEqual({ value: 3 });
  });
});

describe('TASK 139b: Ctrl+D / Ctrl+R of a one-cell selection fill from the neighbour', () => {
  it('Ctrl+D fills the selected cell from the cell ABOVE (`ui.ctrl_d_fill`, probe `ctrld-keys-official.json`)', () => {
    const { wb, sheet } = attached();
    sheet.setValue(5, 6, 9);
    sheet.setValue(6, 6, 7);
    sheet.setActiveCell(6, 6);
    sheet.setSelection(6, 6, 1, 1);
    expect(
      wb.commandManager().execute({ cmd: 'fillDown', sheetName: sheet.name() }),
    ).toBe(true);
    // Measured on the trial: the single cell takes the value of the cell above (7 → 9) and stores the
    // source's RESOLVED style; the entry is labelled `copyCellDown`.
    expect(sheet.getValue(6, 6)).toBe(9);
    expect(sheet.getValue(5, 6)).toBe(9);
    expect(cellJson(wb, 6, 6)).toMatchObject({
      value: 9,
      style: { hAlign: 3, vAlign: 0, themeFont: 'Body', imeMode: 1 },
    });
    expect(
      wb
        .undoManager()
        .getUndoStack()
        .map((x) => (x as { cmd?: string }).cmd),
    ).toEqual(['copyCellDown']);
    expect(wb.undoManager().undo()).toBe(true);
    expect(sheet.getValue(6, 6)).toBe(7);
    expect(cellJson(wb, 6, 6)).toEqual({ value: 7 });
  });
  it('Ctrl+R fills from the cell to the LEFT (`e-ctrl-r` mirror)', () => {
    const { wb, sheet } = attached();
    sheet.setValue(6, 5, 9);
    sheet.setValue(6, 6, 7);
    sheet.setActiveCell(6, 6);
    sheet.setSelection(6, 6, 1, 1);
    expect(
      wb
        .commandManager()
        .execute({ cmd: 'fillRight', sheetName: sheet.name() }),
    ).toBe(true);
    expect(sheet.getValue(6, 6)).toBe(9);
    expect(
      wb
        .undoManager()
        .getUndoStack()
        .map((x) => (x as { cmd?: string }).cmd),
    ).toEqual(['copyCellRight']);
  });
  it('a taller block still fills from its own top cell (TASK 138 `e-ctrl-d`)', () => {
    const { wb, sheet } = attached();
    sheet.setValue(6, 6, 7);
    sheet.setActiveCell(6, 6);
    sheet.setSelection(6, 6, 3, 1);
    expect(
      wb.commandManager().execute({ cmd: 'fillDown', sheetName: sheet.name() }),
    ).toBe(true);
    expect([6, 7, 8].map((r) => sheet.getValue(r, 6))).toEqual([7, 7, 7]);
    expect(cellJson(wb, 7, 6)).toMatchObject({
      value: 7,
      style: { hAlign: 3, vAlign: 0, themeFont: 'Body' },
    });
  });
});
