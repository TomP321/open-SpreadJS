// @vitest-environment jsdom
// TASK 139: undo/redo parity for the cell-edit group. Every expected value below was measured on
// the official 19.2.5 trial by the dev battery `apps/designer-compare/src/t139-batt.ts`
// (`?side=official` vs `?side=ours`, same script), dumps in `.probe/t139/batt0-{official,ours}.json`;
// the battery key is cited per assertion.
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const { Workbook, Range, Style, Fill, Filter, ConditionalFormatting } =
  GC.Spread.Sheets;
type SheetJson = Record<string, unknown>;
type Worksheet = Sheet;
type Work = InstanceType<typeof Workbook>;
type Sheet = InstanceType<typeof GC.Spread.Sheets.Worksheet>;
const at = (k: string): number =>
  (Fill.AutoFillType as unknown as Record<string, number>)[k];

const j = (wb: Work): SheetJson => wb.toJSON() as unknown as SheetJson;
const sheetJson = (wb: Work, name = 'Sheet1'): SheetJson =>
  (j(wb).sheets as Record<string, SheetJson>)[name];
const cellJson = (
  wb: Work,
  row: number,
  col: number,
): SheetJson | undefined => {
  const table = (sheetJson(wb).data as SheetJson | undefined)?.dataTable as
    Record<string, Record<string, unknown>> | undefined;
  return table?.[String(row)]?.[String(col)] as SheetJson | undefined;
};
const sel = (sh: Worksheet) =>
  sh.getSelections().map((r) => [r.row, r.col, r.rowCount, r.colCount]);
const cmds = (wb: Work) =>
  wb
    .undoManager()
    .getUndoStack()
    .map((x) => (x as { cmd?: string }).cmd);
const grid = (sh: Worksheet, rows: number[], cols: number[]) =>
  rows.map((r) => cols.map((c) => sh.getValue(r, c)));
/** Run a probe with the Designer core build's eager serialisation switched on (TASK 75). */
const designerSerialization = (run: () => void): void => {
  const set = (
    GC.Spread.Sheets as unknown as {
      _setDesignerSerialization(on: boolean): void;
    }
  )._setDesignerSerialization;
  set(true);
  try {
    run();
  } finally {
    set(false);
  }
};

describe('TASK 139 editCell style materialisation', () => {
  it('writes an anonymous autoFormatter style record for a TEXT value and drops it again on undo (battery g1.editCell_value)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0),
      um = wb.undoManager();
    sh.setValue(1, 1, 'old');
    expect(
      wb.commandManager().execute({
        cmd: 'editCell',
        sheetName: sh.name(),
        row: 1,
        col: 1,
        newValue: 'hello',
      }),
    ).toBe(true);
    expect(cellJson(wb, 1, 1)).toMatchObject({
      value: 'hello',
      style: { autoFormatter: {} },
    });
    expect(um.canUndo()).toBe(true);
    expect(cmds(wb)).toEqual(['editCell']);
    expect(um.undo()).toBe(true);
    expect(cellJson(wb, 1, 1)).toEqual({ value: 'old' });
    expect(um.canUndo()).toBe(false);
    expect(um.canRedo()).toBe(true);
    expect(um.redo()).toBe(true);
    expect(cellJson(wb, 1, 1)).toMatchObject({
      value: 'hello',
      style: { autoFormatter: {} },
    });
    // Battery `g1.editCell_value` `u2`: the second undo replays (ret=true) but changes nothing.
    expect(um.undo()).toBe(true);
    expect(cellJson(wb, 1, 1)).toEqual({ value: 'old' });
    expect(um.getRedoStack()).toHaveLength(1);
  });
  it('leaves a NUMBER value style-free (battery g1.editCell_number: official dBase carries only `value`)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0);
    sh.setValue(0, 0, 1);
    wb.commandManager().execute({
      cmd: 'editCell',
      sheetName: sh.name(),
      row: 0,
      col: 0,
      newValue: 42,
    });
    expect(cellJson(wb, 0, 0)).toEqual({ value: 42 });
    wb.undoManager().undo();
    expect(sh.getValue(0, 0)).toBe(1);
  });
});

describe('TASK 139 clear / clearValues / clearAndEditing', () => {
  it('`clear` on the selection clears VALUES only and records the entry as `clearValues` (battery g1.clear_selection)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0),
      um = wb.undoManager();
    sh.setValue(0, 0, 'a');
    sh.setValue(0, 1, 'b');
    sh.setValue(1, 0, 'c');
    sh.setValue(1, 1, 'd');
    sh.setValue(5, 5, 'keep');
    const st = new Style();
    st.backColor = '#ff0000';
    sh.setStyle(0, 1, st);
    sh.setSelection(0, 0, 2, 2);
    wb.commandManager().execute({ cmd: 'clear', sheetName: sh.name() });
    expect(grid(sh, [0, 1], [0, 1])).toEqual([
      [null, null],
      [null, null],
    ]);
    expect(
      (sh.getStyle(0, 1) as { backColor?: string; fontWeight?: string })
        .backColor,
    ).toBe('#ff0000');
    expect(sh.getValue(5, 5)).toBe('keep');
    expect(cmds(wb)).toEqual(['clearValues']);
    expect(um.undo()).toBe(true);
    expect(grid(sh, [0, 1], [0, 1])).toEqual([
      ['a', 'b'],
      ['c', 'd'],
    ]);
    expect(um.redo()).toBe(true);
    expect(sh.getValue(0, 0)).toBeNull();
  });
  it('`clearValues` WITHOUT a `ranges` option changes nothing but still records a step (battery g1.clearValues_selection: official noOp=true, stack 1)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0),
      um = wb.undoManager();
    sh.setValue(0, 0, 'a');
    sh.setValue(0, 1, 'b');
    sh.setSelection(0, 0, 2, 2);
    const base = JSON.stringify(j(wb));
    expect(
      wb.commandManager().execute({ cmd: 'clearValues', sheetName: sh.name() }),
    ).toBe(true);
    expect(sh.getValue(0, 0)).toBe('a');
    expect(JSON.stringify(j(wb))).toBe(base);
    expect(um.canUndo()).toBe(true);
    expect(cmds(wb)).toEqual(['clearValues']);
  });
  it('`clearValues` with `ranges` clears and its undo restores (battery g1.clearValues_ranges)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0),
      um = wb.undoManager();
    sh.setValue(0, 0, 'a');
    sh.setValue(1, 1, 'b');
    wb.commandManager().execute({
      cmd: 'clearValues',
      sheetName: sh.name(),
      ranges: [new Range(0, 0, 2, 2)],
    });
    expect(grid(sh, [0, 1], [0, 1])).toEqual([
      [null, null],
      [null, null],
    ]);
    expect(um.undo()).toBe(true);
    expect(grid(sh, [0, 1], [0, 1])).toEqual([
      ['a', null],
      [null, 'b'],
    ]);
  });
  it('`clearAndEditing` without an open editor is a stack-free no-op (battery g1.clearAndEditing: official exec=true, dBase=[], stack 0)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0),
      um = wb.undoManager();
    sh.setValue(0, 0, 'a');
    sh.setSelection(0, 0, 1, 1);
    const base = JSON.stringify(j(wb));
    expect(
      wb
        .commandManager()
        .execute({ cmd: 'clearAndEditing', sheetName: sh.name() }),
    ).toBe(true);
    expect(JSON.stringify(j(wb))).toBe(base);
    expect(um.canUndo()).toBe(false);
    expect(um.undo()).toBe(true);
    expect(sh.getValue(0, 0)).toBe('a');
  });
});

describe('TASK 139 fill command', () => {
  const seed2 = (wb: Work): Worksheet => {
    const sh = wb.getSheet(0);
    sh.setValue(0, 0, 1);
    sh.setValue(1, 0, 2);
    return sh;
  };
  const fillCmd = (wb: Work, options: Record<string, unknown>): void => {
    wb.commandManager().execute({
      cmd: 'fill',
      sheetName: wb.getSheet(0).name(),
      startRange: new Range(0, 0, 2, 1),
      fillRange: new Range(2, 0, 3, 1),
      fillDirection: Fill.FillDirection.down,
      ...options,
    });
  };

  it('copyCells copies the start block into the fill range and moves the selection over both (battery g1.fill_copy_down)', () => {
    const wb = new Workbook(),
      sh = seed2(wb),
      um = wb.undoManager();
    fillCmd(wb, { autoFillType: at('copyCells') });
    expect([0, 1, 2, 3, 4].map((r) => sh.getValue(r, 0))).toEqual([
      1, 2, 1, 2, 1,
    ]);
    expect(sel(sh)).toEqual([[0, 0, 5, 1]]);
    expect(cmds(wb)).toEqual(['fill']);
    expect(um.undo()).toBe(true);
    expect([2, 3, 4].map((r) => sh.getValue(r, 0))).toEqual([null, null, null]);
    expect(sel(sh)).toEqual([[0, 0, 2, 1]]);
    expect(um.redo()).toBe(true);
    expect([0, 1, 2, 3, 4].map((r) => sh.getValue(r, 0))).toEqual([
      1, 2, 1, 2, 1,
    ]);
    expect(sel(sh)).toEqual([[0, 0, 5, 1]]);
  });
  it('fillSeries writes the series AND a per-row default-data node that survives the undo (battery g1.fill_series_down: official `defaultData.2..4 = {}`, still present after undo)', () => {
    const wb = new Workbook(),
      sh = seed2(wb),
      um = wb.undoManager();
    fillCmd(wb, { autoFillType: at('fillSeries') });
    expect([2, 3, 4].map((r) => sh.getValue(r, 0))).toEqual([3, 4, 5]);
    const defaultRows = (wb: Work) =>
      Object.keys((sheetJson(wb).defaultData ?? {}) as Record<string, unknown>);
    expect(defaultRows(wb)).toEqual(['2', '3', '4']);
    expect(um.undo()).toBe(true);
    expect([2, 3, 4].map((r) => sh.getValue(r, 0))).toEqual([null, null, null]);
    expect(defaultRows(wb)).toEqual(['2', '3', '4']);
  });
  it('without `autoFillType` the fill writes no value but still moves the selection and records (battery g1.fill_no_type)', () => {
    const wb = new Workbook(),
      sh = seed2(wb),
      um = wb.undoManager();
    fillCmd(wb, {});
    expect([2, 3, 4].map((r) => sh.getValue(r, 0))).toEqual([null, null, null]);
    expect(sel(sh)).toEqual([[0, 0, 5, 1]]);
    expect(cmds(wb)).toEqual(['fill']);
    expect(um.undo()).toBe(true);
    expect(sel(sh)).toEqual([[0, 0, 2, 1]]);
  });
  it('AutoFillType.clearValues clears the fill range only (battery g1.fill_clear_values_type)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0),
      um = wb.undoManager();
    sh.setValue(0, 0, 1);
    sh.setValue(1, 0, 'gone');
    sh.setValue(2, 0, 'gone2');
    wb.commandManager().execute({
      cmd: 'fill',
      sheetName: sh.name(),
      startRange: new Range(0, 0, 1, 1),
      fillRange: new Range(1, 0, 2, 1),
      autoFillType: at('clearValues'),
      fillDirection: Fill.FillDirection.down,
    });
    expect([0, 1, 2].map((r) => sh.getValue(r, 0))).toEqual([1, null, null]);
    expect(um.undo()).toBe(true);
    expect([0, 1, 2].map((r) => sh.getValue(r, 0))).toEqual([
      1,
      'gone',
      'gone2',
    ]);
  });
  it('an UP fill restores the selection AND the active cell on undo (battery g1.fill_up: official u1 `selections.0.row = 2`, `activeRow = 2`)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0),
      um = wb.undoManager();
    sh.setValue(2, 0, 1);
    sh.setValue(3, 0, 2);
    wb.commandManager().execute({
      cmd: 'fill',
      sheetName: sh.name(),
      startRange: new Range(2, 0, 2, 1),
      fillRange: new Range(0, 0, 2, 1),
      autoFillType: at('copyCells'),
      fillDirection: Fill.FillDirection.up,
    });
    expect([0, 1, 2, 3].map((r) => sh.getValue(r, 0))).toEqual([1, 2, 1, 2]);
    expect(sel(sh)).toEqual([[0, 0, 4, 1]]);
    expect(um.undo()).toBe(true);
    expect([0, 1].map((r) => sh.getValue(r, 0))).toEqual([null, null]);
    expect(sel(sh)).toEqual([[2, 0, 2, 1]]);
    expect(sh.getActiveRowIndex()).toBe(2);
  });
});

describe('TASK 139 dragDrop command', () => {
  const drop = (wb: Work, copy: boolean): void => {
    wb.commandManager().execute({
      cmd: 'dragDrop',
      sheetName: wb.getSheet(0).name(),
      fromRow: 0,
      fromColumn: 0,
      toRow: 3,
      toColumn: 3,
      rowCount: 2,
      columnCount: 2,
      copy,
      insert: false,
      option: GC.Spread.Sheets.CopyToOptions.all,
    });
  };
  it('copies the block, moves selection and active cell to the target, and its undo clears them (battery g1.dragDrop_copy: official after `activeRow/activeCol = 3`, u1 `(missing)` + selection at the source rect)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0),
      um = wb.undoManager();
    sh.setValue(0, 0, 'a');
    sh.setValue(0, 1, 'b');
    sh.setValue(1, 0, 'c');
    sh.setValue(1, 1, 3.5);
    sh.setFormula(1, 1, '=A1+0.5');
    const st = new Style();
    st.fontWeight = 'bold';
    sh.setStyle(0, 0, st);
    // The battery hosts the workbook under the Designer, whose core build coalesces equal
    // relative formula patterns into `sharedFormulas` (TASK 75) — switch our core to that mode.
    designerSerialization(() => {
      drop(wb, true);
      expect(sel(sh)).toEqual([[3, 3, 2, 2]]);
      expect([sh.getActiveRowIndex(), sh.getActiveColumnIndex()]).toEqual([
        3, 3,
      ]);
      expect(grid(sh, [3, 4], [3, 4])).toEqual([
        ['a', 'b'],
        ['c', expect.anything()],
      ]);
      expect(sheetJson(wb).sharedFormulas).toMatchObject({
        '0': {
          baseRow: 1,
          baseColumn: 1,
          lastRow: 4,
          lastColumn: 4,
          formula: 'A1+0.5',
        },
      });
      expect(um.undo()).toBe(true);
      expect(grid(sh, [3, 4], [3, 4])).toEqual([
        [null, null],
        [null, null],
      ]);
      expect(sel(sh)).toEqual([[0, 0, 2, 2]]);
      expect([sh.getActiveRowIndex(), sh.getActiveColumnIndex()]).toEqual([
        0, 0,
      ]);
      expect(sheetJson(wb).activeRow).toBeUndefined();
      expect(sheetJson(wb).sharedFormulas).toBeUndefined();
      expect(String(sh.getFormula(1, 1))).toContain('A1+0.5');
    });
  });
  it('a move (copy=false) empties the source and its undo restores it (battery g1.dragDrop_move)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0),
      um = wb.undoManager();
    sh.setValue(0, 0, 'a');
    sh.setValue(0, 1, 'b');
    sh.setValue(1, 0, 'c');
    sh.setValue(1, 1, 'd');
    drop(wb, false);
    expect(grid(sh, [0, 1, 3, 4], [0, 1, 3, 4])).toEqual([
      [null, null, null, null],
      [null, null, null, null],
      [null, null, 'a', 'b'],
      [null, null, 'c', 'd'],
    ]);
    expect(um.undo()).toBe(true);
    expect(grid(sh, [0, 1, 3, 4], [0, 1, 3, 4])).toEqual([
      ['a', 'b', null, null],
      ['c', 'd', null, null],
      [null, null, null, null],
      [null, null, null, null],
    ]);
  });
});

describe('TASK 139 row filter', () => {
  const attach = (sh: Worksheet): InstanceType<typeof Filter.HideRowFilter> => {
    const rf = new Filter.HideRowFilter(new Range(0, 0, 5, 2));
    (sh as unknown as { rowFilter: (f?: unknown) => unknown }).rowFilter(rf);
    rf.addFilterItem(
      0,
      new ConditionalFormatting.Condition(
        ConditionalFormatting.ConditionType.numberCondition,
        {
          compareType: 0 /* ConditionalFormatting.ComparisonOperators.equalsTo */,
          expected: 'odd',
        },
      ),
    );
    rf.filter();
    return rf;
  };
  const rows = (wb: Work) =>
    (sheetJson(wb).rows ?? []) as { isFilter?: boolean; visible?: boolean }[];

  it('hides filtered rows with the `isFilter` marker and scrolls the viewport to the first visible row (battery g1.filter_api: official `rows [{visible:false, isFilter:true}…]`, `topCellIndex 5`, stack 0/0/0/0)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0);
    sh.setValue(0, 0, 'H1');
    sh.setValue(0, 1, 'H2');
    for (let i = 1; i < 5; i++) {
      sh.setValue(i, 0, i % 2 ? 'odd' : 'even');
      sh.setValue(i, 1, i);
    }
    attach(sh);
    expect([1, 2, 3, 4].map((r) => sh.getRowVisible(r))).toEqual([
      false,
      false,
      false,
      false,
    ]);
    expect(rows(wb).slice(0, 5)).toEqual(
      [0, 1, 2, 3, 4].map(() => ({ isFilter: true, visible: false })),
    );
    expect(sheetJson(wb).topCellIndex).toBe(5);
    expect(wb.undoManager().canUndo()).toBe(false);
  });
  it("the trial numberCondition compares NUMBERS: a text cell never matches `expected: 'odd'` (battery g1.filter_api probe vis=[false,false,false,false])", () => {
    const text = new ConditionalFormatting.Condition(
      ConditionalFormatting.ConditionType.numberCondition,
      {
        compareType: 0 /* ConditionalFormatting.ComparisonOperators.equalsTo */,
        expected: 'odd',
      },
    );
    expect(text.evaluate(null, 1, 0, 'odd')).toBe(false);
    const numeric = new ConditionalFormatting.Condition(
      ConditionalFormatting.ConditionType.numberCondition,
      {
        compareType: 0 /* ConditionalFormatting.ComparisonOperators.equalsTo */,
        expected: 3,
      },
    );
    expect(numeric.evaluate(null, 1, 0, 3)).toBe(true);
    expect(numeric.evaluate(null, 1, 0, 'odd')).toBe(false);
    const cellValue = new ConditionalFormatting.Condition(
      ConditionalFormatting.ConditionType.cellValueCondition,
      { compareType: 0, expected: 'odd' },
    );
    expect(cellValue.evaluate(null, 1, 0, 'odd')).toBe(true);
  });
  it('unfilter drops the `rows` records and brings the viewport anchor back (battery g1.filter_remove_api: official `rows (missing)`, `topCellIndex 0`)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0);
    sh.setValue(0, 0, 'H1');
    for (let i = 1; i < 5; i++) {
      sh.setValue(i, 0, i % 2 ? 'odd' : 'even');
      sh.setValue(i, 1, i);
    }
    const rf = attach(sh);
    expect(sheetJson(wb).topCellIndex).toBe(5);
    rf.unfilter();
    expect([1, 2, 3, 4].map((r) => sh.getRowVisible(r))).toEqual([
      true,
      true,
      true,
      true,
    ]);
    expect(sheetJson(wb).rows).toBeUndefined();
    expect(sheetJson(wb).topCellIndex).toBe(0);
  });
});
