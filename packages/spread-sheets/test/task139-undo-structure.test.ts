// @vitest-environment jsdom
// TASK 139: undo/redo parity for the structure group. Expected values were measured on the official
// 19.2.5 trial by `apps/designer-compare/src/t139-batt.ts` (`?side=official` vs `?side=ours`),
// dumps `.probe/t139/batt1-{official,ours}.json`; each assertion cites its battery key.
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const { Workbook, Worksheet } = GC.Spread.Sheets;
type Work = InstanceType<typeof Workbook>;
type SheetJson = Record<string, unknown>;
type OutlineJson = {
  items: ({
    level: number;
    collapsed: boolean;
    viewCollapsed: boolean;
  } | null)[];
  itemsData?: { index: number; count: number; info: { level: number } }[];
};
const sheetJson = (wb: Work, name = 'Sheet1'): SheetJson =>
  (wb.toJSON() as unknown as { sheets: Record<string, SheetJson> }).sheets[
    name
  ];
const cmds = (wb: Work) =>
  wb
    .undoManager()
    .getUndoStack()
    .map((x) => (x as { cmd?: string }).cmd);

describe('TASK 139 structure commands and the undo stack', () => {
  it('public sheet APIs do NOT enter the undo stack (battery g2.addRows_api: official stackLens 0/0/0/0, `rowCount 202`, value shifted to row 4)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0),
      um = wb.undoManager();
    sh.setValue(2, 0, 'shift me');
    sh.addRows(1, 2);
    expect(sheetJson(wb).rowCount).toBe(202);
    expect(sh.getValue(4, 0)).toBe('shift me');
    expect(um.canUndo()).toBe(false);
    expect(um.canRedo()).toBe(false);
    // The trial's undo()/redo() still report success on the empty stack (`g4.undo_on_empty`).
    expect(um.undo()).toBe(true);
    expect(um.redo()).toBe(true);
    expect(sh.getValue(4, 0)).toBe('shift me');
  });
  it('`copySheet` is not undoable and the copy takes the active slot (battery g2.copySheet_cmd: official `activeSheetIndex 1`, `Sheet1.isSelected false`)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0),
      um = wb.undoManager();
    sh.setValue(0, 0, 'src');
    wb.commandManager().execute({
      cmd: 'copySheet',
      sheetName: sh.name(),
      targetIndex: 1,
      newName: 'CopyOf',
    });
    const json = wb.toJSON() as unknown as {
      sheetCount?: number;
      activeSheetIndex?: number;
      sheets: Record<string, SheetJson>;
    };
    expect(json.sheetCount).toBe(2);
    expect(json.activeSheetIndex).toBe(1);
    expect(json.sheets.Sheet1.isSelected).toBe(false);
    expect(json.sheets.CopyOf.isSelected).toBe(true);
    expect(um.canUndo()).toBe(false);
    expect(um.undo()).toBe(true);
    expect(wb.getSheetCount()).toBe(2);
  });
  it('`autoFitColumn` records only the fitted column and its undo removes the record entirely (battery g2.autoFitColumn_cmd: official `columns [null,{size:160}]`, u1 `columns (missing)`)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0),
      um = wb.undoManager();
    sh.setValue(0, 1, 'wide column content here');
    // jsdom has no canvas 2D: supply the measuring context (the trial probe width is 160 px, the
    // assertion here is the record SHAPE — a fitted entry only, no materialised default sizes).
    (
      sh as unknown as { measureContext: () => CanvasRenderingContext2D }
    ).measureContext = () =>
      ({
        font: '',
        measureText: (text: string) => ({ width: String(text).length * 6 }),
      }) as unknown as CanvasRenderingContext2D;
    expect(
      wb.commandManager().execute({
        cmd: 'autoFitColumn',
        sheetName: sh.name(),
        columns: [{ col: 1 }],
      }),
    ).toBe(true);
    // TASK 144 (battery `insertSheetColumns` proved the shape): the trial's live array keeps a
    // HOLE for the property-less column — the file spelling is `null` only after JSON.stringify.
    expect(sheetJson(wb).columns).toEqual([undefined, { size: 147 }]);
    expect(Object.hasOwn(sheetJson(wb).columns as unknown[], '0')).toBe(false);
    expect([0, 1, 2].map((c) => sh.getColumnWidth(c))).toEqual([62, 147, 62]);
    expect(cmds(wb)).toEqual(['autoFitColumn']);
    expect(um.undo()).toBe(true);
    expect(sheetJson(wb).columns).toBeUndefined();
    expect([0, 1, 2].map((c) => sh.getColumnWidth(c))).toEqual([62, 62, 62]);
    expect(um.redo()).toBe(true);
    expect(sheetJson(wb).columns).toEqual([undefined, { size: 147 }]);
    expect(um.undo()).toBe(true);
    expect(um.undo()).toBe(true);
    expect(sheetJson(wb).columns).toBeUndefined();
  });
  it('an all-empty AutoFit reports false and records nothing (battery g2.autoFit_calib: official `exec=false` for the empty-column fit, and `g2.autoFit_calib` u1 `rows (missing)` — the fit leaves no default-size residue)', () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0),
      um = wb.undoManager();
    (
      sh as unknown as { measureContext: () => CanvasRenderingContext2D }
    ).measureContext = () =>
      ({
        font: '',
        measureText: (text: string) => ({ width: String(text).length * 6 }),
      }) as unknown as CanvasRenderingContext2D;
    expect(
      wb.commandManager().execute({
        cmd: 'autoFitColumn',
        sheetName: sh.name(),
        columns: [{ col: 3 }],
      }),
    ).toBe(false);
    expect(
      wb.commandManager().execute({
        cmd: 'autoFitRow',
        sheetName: sh.name(),
        rows: [{ row: 3 }],
      }),
    ).toBe(false);
    expect(sheetJson(wb).columns).toBeUndefined();
    expect(sheetJson(wb).rows).toBeUndefined();
    expect(um.canUndo()).toBe(false);
    expect(um.getUndoStack()).toHaveLength(0);
  });
  it("`outlineRow` writes the trial's SPARSE items array, and its undo keeps the records at level -1 (battery g2.outlineRow_cmd: official items `[, , item, item, item]`, u1 `items.2.level = -1` + `itemsData.0.info.level = -1`)", () => {
    const wb = new Workbook(),
      sh = wb.getSheet(0),
      um = wb.undoManager();
    sh.setValue(2, 0, 'g');
    expect(
      wb.commandManager().execute({
        cmd: 'outlineRow',
        sheetName: sh.name(),
        index: 2,
        count: 3,
      }),
    ).toBe(true);
    const outlines = () => sheetJson(wb).rowOutlines as OutlineJson;
    const items = outlines().items;
    expect(items.length).toBe(5);
    expect(Object.hasOwn(items, 0)).toBe(false);
    expect(Object.hasOwn(items, 1)).toBe(false);
    expect(items.slice(2, 5)).toEqual(
      [0, 1, 2].map(() => ({
        level: 0,
        collapsed: false,
        viewCollapsed: false,
      })),
    );
    expect(outlines().itemsData).toEqual([
      { index: 2, count: 3, info: { level: 0, collapsed: false } },
    ]);
    expect(cmds(wb)).toEqual(['outlineRow']);
    expect(um.undo()).toBe(true);
    expect(outlines().items.slice(2, 5)).toEqual(
      [0, 1, 2].map(() => ({
        level: -1,
        collapsed: false,
        viewCollapsed: false,
      })),
    );
    expect(outlines().itemsData).toEqual([
      { index: 2, count: 3, info: { level: -1, collapsed: false } },
    ]);
    expect(um.redo()).toBe(true);
    expect(outlines().items.slice(2, 5)).toEqual(
      [0, 1, 2].map(() => ({
        level: 0,
        collapsed: false,
        viewCollapsed: false,
      })),
    );
    expect(um.undo()).toBe(true);
    expect(um.undo()).toBe(true);
    expect(outlines().items.slice(2, 5)).toEqual(
      [0, 1, 2].map(() => ({
        level: -1,
        collapsed: false,
        viewCollapsed: false,
      })),
    );
  });
  it('a bare Worksheet (no workbook) keeps the same outline item shape (battery g2.outlineColumn_cmd parity of the record)', () => {
    const sheet = new Worksheet('Data');
    sheet.columnOutlines.group(2, 3);
    const items = (sheet.toJSON().columnOutlines as OutlineJson).items;
    expect(items.length).toBe(5);
    expect(items.slice(2, 5)).toEqual(
      [0, 1, 2].map(() => ({
        level: 0,
        collapsed: false,
        viewCollapsed: false,
      })),
    );
  });
});
