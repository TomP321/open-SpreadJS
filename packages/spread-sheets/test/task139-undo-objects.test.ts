// @vitest-environment jsdom
// TASK 139: undo/redo parity for the formatting group (floating objects, tables) plus the
// group-4 compound probes. Expected values were measured on the official 19.2.5 trial by
// `apps/designer-compare/src/t139-batt.ts` (`?side=official` vs `?side=ours`), dumps
// `.probe/t139/batt2-{official,ours}.json` / `batt3-*.json`; each assertion cites its battery key.
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const { Workbook, Range } = GC.Spread.Sheets;
type Work = InstanceType<typeof Workbook>;
type Sheet = InstanceType<typeof GC.Spread.Sheets.Worksheet>;
const { FloatingObject } = GC.Spread.Sheets.FloatingObjects;
type SheetJson = Record<string, unknown>;
type ShapeJson = Record<string, number | string | boolean | undefined>;
const sheetJson = (wb: Work): SheetJson =>
  (wb.toJSON() as unknown as { sheets: Record<string, SheetJson> }).sheets
    .Sheet1;
const shapes = (sh: Sheet): ShapeJson[] =>
  sh.toJSON().floatingObjects as ShapeJson[];
const cmds = (wb: Work) =>
  wb
    .undoManager()
    .getUndoStack()
    .map((x) => (x as { cmd?: string }).cmd);
const addShape = (sh: Sheet, name = 'shape1'): ShapeJson => {
  const o = new FloatingObject(name, 10, 10, 100, 60);
  sh.floatingObjects.add(o);
  o.isSelected(true);
  sh.setSelection(0, 0, 1, 1);
  return shapes(sh)[0];
};

describe('TASK 139 floating-object commands', () => {
  it('resizeFloatingObjects without the documented offsets stores NaN sizes and clamps the end anchor to the LAST layout cell (battery g3.shape_resize_cmd: official `width/height "NaN"`, `endRow 199` + `endRowOffset 20`, `endColumn 19` + `endColumnOffset 62`)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0);
    addShape(sh);
    expect(
      wb.commandManager().execute({
        cmd: 'resizeFloatingObjects',
        sheetName: sh.name(),
        floatingObjects: ['shape1'],
        width: 140,
        height: 80,
      }),
    ).toBe(true);
    const stored = shapes(sh)[0];
    expect(Number.isNaN(Number(stored.width))).toBe(true);
    expect(Number.isNaN(Number(stored.height))).toBe(true);
    expect(stored).toMatchObject({
      endRow: 199,
      endRowOffset: 20,
      endColumn: 19,
      endColumnOffset: 62,
    });
    expect(cmds(wb)).toEqual(['resizeFloatingObjects']);
    expect(wb.undoManager().undo()).toBe(true);
    expect(shapes(sh)[0]).toMatchObject({
      width: 100,
      height: 60,
      endRow: 3,
      endRowOffset: 10,
      endColumn: 1,
      endColumnOffset: 48,
    });
    // Official u1: the cell selection is wiped and the record names the (absent) active range.
    expect(sheetJson(wb).selections).toEqual({
      length: 0,
      activeSelectedRangeIndex: -1,
    });
    // Official r1 is selection-free: the trial does NOT bring the cell selection back on redo.
    expect(wb.undoManager().redo()).toBe(true);
    expect(sheetJson(wb).selections).toEqual({
      length: 0,
      activeSelectedRangeIndex: -1,
    });
    expect(shapes(sh)[0]).toMatchObject({ endRow: 199, endColumn: 19 });
  });
  it('moveFloatingObjects re-anchors the shape and its undo wipes the selection without restoring it on redo (battery g3.shape_move_cmd: official `x 50`/`y 35`, `startRow 1`, `startColumnOffset 50`, `endRow 4`, `endColumn 2`, u1 `selections.length 0` + `activeSelectedRangeIndex -1`, r1 selection-free)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0);
    addShape(sh);
    expect(
      wb.commandManager().execute({
        cmd: 'moveFloatingObjects',
        sheetName: sh.name(),
        floatingObjects: ['shape1'],
        offsetX: 40,
        offsetY: 25,
      }),
    ).toBe(true);
    expect(shapes(sh)[0]).toMatchObject({
      x: 50,
      y: 35,
      startRow: 1,
      startRowOffset: 15,
      startColumnOffset: 50,
      endRow: 4,
      endRowOffset: 15,
      endColumn: 2,
      endColumnOffset: 26,
    });
    expect(sheetJson(wb).selections).toMatchObject({ length: 1 });
    expect(wb.undoManager().undo()).toBe(true);
    expect(shapes(sh)[0]).toMatchObject({
      x: 10,
      y: 10,
      startRow: 0,
      startRowOffset: 10,
      startColumnOffset: 10,
      endRow: 3,
      endRowOffset: 10,
      endColumn: 1,
      endColumnOffset: 48,
    });
    expect(sheetJson(wb).selections).toEqual({
      length: 0,
      activeSelectedRangeIndex: -1,
    });
    expect(wb.undoManager().redo()).toBe(true);
    expect(sheetJson(wb).selections).toEqual({
      length: 0,
      activeSelectedRangeIndex: -1,
    });
  });
  it('dragCopyFloatingObjects without the `floatingObjects` names does nothing and records nothing (battery g3.shape_dragCopy_cmd: official exec=false, dBase=[], stack 0)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0);
    addShape(sh);
    expect(
      wb.commandManager().execute({
        cmd: 'dragCopyFloatingObjects',
        sheetName: sh.name(),
        offsetX: 60,
        offsetY: 60,
      }),
    ).toBe(false);
    expect(sh.floatingObjects.all().length).toBe(1);
    expect(wb.undoManager().canUndo()).toBe(false);
  });
  it('a named drag copy lands re-anchored with an auto name, deselects the source, and its undo restores the source selection (battery g3.shape_dragCopy_named: official copy `endColumn 2`/`endColumnOffset 46`/`endRow 6`/`endRowOffset 10`, name `FloatingObject1`, `floatingObjects.0.isSelected` gone after / `true (added)` after undo)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0);
    addShape(sh);
    expect(
      wb.commandManager().execute({
        cmd: 'dragCopyFloatingObjects',
        sheetName: sh.name(),
        floatingObjects: ['shape1'],
        offsetX: 60,
        offsetY: 60,
      }),
    ).toBe(true);
    expect(sh.floatingObjects.all().map((o) => o.name())).toEqual([
      'shape1',
      'FloatingObject1',
    ]);
    expect(shapes(sh)[0].isSelected).toBeUndefined();
    expect(shapes(sh)[1]).toMatchObject({
      name: 'FloatingObject1',
      isSelected: true,
      startColumnOffset: 8,
      endColumn: 2,
      endColumnOffset: 46,
      endRow: 6,
      endRowOffset: 10,
    });
    expect(cmds(wb)).toEqual(['dragCopyFloatingObjects']);
    expect(wb.undoManager().undo()).toBe(true);
    expect(sh.floatingObjects.all().map((o) => o.name())).toEqual(['shape1']);
    expect(shapes(sh)[0].isSelected).toBe(true);
    expect(sheetJson(wb).selections).toEqual({
      length: 0,
      activeSelectedRangeIndex: -1,
    });
    expect(wb.undoManager().redo()).toBe(true);
    expect(sh.floatingObjects.all().map((o) => o.name())).toEqual([
      'shape1',
      'FloatingObject1',
    ]);
  });
  it('deleteFloatingObjects on the selected shape undoes to the full record and stays selection-free on redo (battery g3.shape_delete_cmd: official after `floatingObjects (missing)`, u1 record with `isSelect…`, r1 `floatingObjects (missing)`)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0);
    addShape(sh);
    expect(
      wb
        .commandManager()
        .execute({ cmd: 'deleteFloatingObjects', sheetName: sh.name() }),
    ).toBe(true);
    expect(sheetJson(wb).floatingObjects).toBeUndefined();
    expect(wb.undoManager().undo()).toBe(true);
    expect(shapes(sh)[0]).toMatchObject({
      name: 'shape1',
      width: 100,
      height: 60,
      endRow: 3,
      endRowOffset: 10,
      endColumn: 1,
      endColumnOffset: 48,
    });
    expect(sheetJson(wb).selections).toEqual({
      length: 0,
      activeSelectedRangeIndex: -1,
    });
    expect(wb.undoManager().redo()).toBe(true);
    expect(sheetJson(wb).floatingObjects).toBeUndefined();
    expect(sheetJson(wb).selections).toEqual({
      length: 0,
      activeSelectedRangeIndex: -1,
    });
  });
});

describe('TASK 139 table commands', () => {
  const seed = (wb: Work, extra = false): Sheet => {
    const sh = wb.getSheet(0);
    sh.setArray(0, 0, [
      ['a', 'b'],
      [1, 2],
      [3, 4],
    ]);
    if (extra) {
      sh.setValue(3, 0, 5);
      sh.setValue(3, 1, 6);
      sh.setValue(4, 0, 7);
      sh.setValue(4, 1, 8);
    }
    sh.tables.add('MyTable', 0, 0, 3, 2, 'TableStyleLight1');
    return sh;
  };
  const table = (wb: Work): Record<string, never> =>
    (sheetJson(wb).tables as Record<string, never>[])[0];

  it('tableInsertRows shifts the body and undoes the shift in ONE step (battery g3.tableInsertRows_cmd: official `dataTable.1/2 (missing)`, `dataTable.3/4` written, `tables.0.rowCount 5` + `rowFilter.range.rowCount 4`)', () => {
    const wb = new Workbook(),
      sh = seed(wb),
      um = wb.undoManager();
    expect(
      wb.commandManager().execute({
        cmd: 'tableInsertRows',
        sheetName: sh.name(),
        tableName: 'MyTable',
        row: 1,
        count: 2,
      }),
    ).toBe(true);
    expect(table(wb)).toMatchObject({ rowCount: 5 });
    expect(
      (table(wb).rowFilter as { range: { rowCount: number } }).range.rowCount,
    ).toBe(4);
    expect(sh.getValue(3, 0)).toBe(1);
    expect(sh.getValue(4, 1)).toBe(4);
    expect(cmds(wb)).toEqual(['tableInsertRows']);
    expect(um.undo()).toBe(true);
    expect(table(wb)).toMatchObject({ rowCount: 3 });
    expect(
      (table(wb).rowFilter as { range: { rowCount: number } }).range.rowCount,
    ).toBe(2);
    expect(sh.getValue(1, 0)).toBe(1);
    expect(sh.getValue(2, 1)).toBe(4);
    expect(um.redo()).toBe(true);
    expect(sh.getValue(3, 0)).toBe(1);
    expect(um.undo()).toBe(true);
    expect(um.undo()).toBe(true);
    expect(sh.getValue(1, 0)).toBe(1);
  });
  it('tableDeleteColumns removes the column and its undo restores the record, leaving the trial\'s empty `sortInfo` residue (battery g3.tableDeleteColumns_cmd: official u1 `tables.0.columns.1 {name:"b"}` + `rowFilter.sortInfo = {} (added)`)', () => {
    const wb = new Workbook(),
      sh = seed(wb),
      um = wb.undoManager();
    expect(
      wb.commandManager().execute({
        cmd: 'tableDeleteColumns',
        sheetName: sh.name(),
        tableName: 'MyTable',
        col: 1,
        count: 1,
      }),
    ).toBe(true);
    expect(table(wb)).toMatchObject({ colCount: 1 });
    expect(sh.getValue(0, 1)).toBeNull();
    expect(um.undo()).toBe(true);
    expect(table(wb)).toMatchObject({ colCount: 2 });
    expect(
      (table(wb).columns as { name: string }[]).map((c) => c.name),
    ).toEqual(['a', 'b']);
    expect(sh.getValue(0, 1)).toBe('b');
    // The trial re-creates the table's row filter without a sortInfo on the delete, and its undo
    // materialises an empty `sortInfo` record — the residue survives the redo too.
    expect((table(wb).rowFilter as Record<string, unknown>).sortInfo).toEqual(
      {},
    );
  });
  it('tableResize grows the table over the target range and undoes back (battery g3.tableResize_cmd: official `tables.0.rowCount 5` + `rowFilter.range.rowCount 4`, u1 3/2)', () => {
    const wb = new Workbook(),
      sh = seed(wb, true),
      um = wb.undoManager();
    expect(
      wb.commandManager().execute({
        cmd: 'tableResize',
        sheetName: sh.name(),
        tableName: 'MyTable',
        resizeToRange: new Range(0, 0, 5, 2),
      }),
    ).toBe(true);
    expect(table(wb)).toMatchObject({ rowCount: 5 });
    expect(
      (table(wb).rowFilter as { range: { rowCount: number } }).range.rowCount,
    ).toBe(4);
    expect(um.undo()).toBe(true);
    expect(table(wb)).toMatchObject({ rowCount: 3 });
    expect(
      (table(wb).rowFilter as { range: { rowCount: number } }).range.rowCount,
    ).toBe(2);
    expect(um.redo()).toBe(true);
    expect(table(wb)).toMatchObject({ rowCount: 5 });
  });
});

describe('TASK 139 compound and API probes', () => {
  it('`fromJSON` with a data block replaces the area record: without `defaultDataNode` in the input it disappears from the JSON, and a workbook load never enters the undo stack (battery g4.fromJSON_api: official `data.defaultDataNode (missing)`, stack 0/0/0/0)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0);
    sh.setValue(0, 0, 'a');
    const before = (sheetJson(wb).data as Record<string, unknown>)
      .defaultDataNode;
    expect(before).toBeDefined();
    sh.fromJSON({
      name: 'Sheet1',
      data: { dataTable: { 0: { 0: { value: 'z' } } } },
    });
    const data = sheetJson(wb).data as Record<string, unknown>;
    expect(
      (
        data.dataTable as Record<string, Record<string, { value: string }>>
      )[0][0].value,
    ).toBe('z');
    expect(data.defaultDataNode).toBeUndefined();
    expect(wb.undoManager().canUndo()).toBe(false);
    expect(wb.undoManager().undo()).toBe(true);
    expect(sh.getValue(0, 0)).toBe('z');
    // Writing the default style again brings the node back into the JSON.
    sh.setStyle(-1, -1, sh.getDefaultStyle());
    expect(
      (sheetJson(wb).data as Record<string, unknown>).defaultDataNode,
    ).toBeDefined();
  });
});
