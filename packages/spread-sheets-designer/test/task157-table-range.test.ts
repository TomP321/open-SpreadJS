// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 157 item 7 — Format as Table and Convert to Range, measured on the 19.2.5 trial
 * (`.probe/t157/k37-styles-table.mjs`, `dbg17.mjs`, `dbg19.mjs`, `dbg20.mjs`):
 *  - the gallery apply creates `Table1` over the selection with the chosen built-in style;
 *  - the trial's Convert to Range keeps the data AND makes the table theme's look permanent:
 *    after the conversion the header cell's OWN style carries the theme's bold
 *    (`getStyle(row,col).fontWeight === 'bold'`) while the table record disappears;
 *  - the undo stack labels are `Designer.formatAsTable` (apply) and `tableToRange` (convert).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { Designer } from '../lib/main.ts';
import { applyBuiltin } from '../lib/commands/actions.ts';
import { stubCanvas2d } from './canvas-stub.js';

function mountDesigner(): { d: any; sheet: any } {
  stubCanvas2d();
  (globalThis as any).ResizeObserver ??= class {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  };
  const host = document.createElement('div');
  Object.defineProperties(host, {
    clientWidth: { configurable: true, value: 800 },
    clientHeight: { configurable: true, value: 500 },
  });
  document.body.appendChild(host);
  const d = new Designer(host) as any;
  const sheet = d.getWorkbook().getActiveSheet();
  sheet.setArray(1, 1, [
    ['North', 'Q1', 'Q2'],
    [10, 20, 30],
    [40, 50, 60],
    [70, 80, 90],
    [100, 110, 120],
  ]);
  sheet.setSelection(1, 1, 5, 3);
  d.getWorkbook().undoManager().clear();
  return { d, sheet };
}

const cmds = (d: any) =>
  d
    .getWorkbook()
    .undoManager()
    .getUndoStack()
    .map((x: any) => x.cmd);

describe('TASK 157: Format as Table + Convert to Range (trial semantics)', () => {
  let d: any;
  afterEach(() => {
    d?.destroy?.();
    d = undefined;
    document.body.innerHTML = '';
  });

  it('applying a built-in table style creates the table and the header renders bold', () => {
    const mounted = mountDesigner();
    d = mounted.d;
    applyBuiltin(d, 'applyTable', {
      data: {
        row: 1,
        col: 1,
        rowCount: 5,
        colCount: 3,
        style: 'Light1',
        headerRows: 1,
      },
    });
    const tables = mounted.sheet.tables.all();
    expect(
      tables.map((t: any) => [
        t.name(),
        t.range().row,
        t.range().col,
        t.range().rowCount,
        t.range().colCount,
      ]),
    ).toEqual([['Table1', 1, 1, 5, 3]]);
    expect(mounted.sheet.getActualStyle(1, 1).fontWeight).toBe('bold'); // trial: header bold while the table exists
    expect(mounted.sheet.getStyle(1, 1)?.fontWeight ?? null).toBe(null); // trial: the cell carries no own style yet
    expect(mounted.sheet.getValue(1, 1)).toBe('North'); // the header text survives
  });

  it('Convert to Range keeps the data and bakes the theme look into the cells', () => {
    const mounted = mountDesigner();
    d = mounted.d;
    applyBuiltin(d, 'applyTable', {
      data: {
        row: 1,
        col: 1,
        rowCount: 5,
        colCount: 3,
        style: 'Light1',
        headerRows: 1,
      },
    });
    const headerFillBefore =
      mounted.sheet.getActualStyle(1, 1).backColor ?? null;
    d.runUndoable('convertTableToRange', { table: 'Table1' });
    const sheet = mounted.sheet;
    expect(sheet.tables.all()).toEqual([]); // the table record is gone
    expect(sheet.toJSON().tables ?? null).toBe(null);
    expect(sheet.getValue(1, 1)).toBe('North'); // keepData
    expect(sheet.getStyle(1, 1)?.fontWeight).toBe('bold'); // trial dbg17: ownBold === 'bold' after the conversion
    expect(sheet.getActualStyle(1, 1).fontWeight).toBe('bold');
    expect(sheet.getActualStyle(1, 1).backColor ?? null).toBe(headerFillBefore); // the header fill survives the conversion
    expect(sheet.getActualStyle(1, 1).foreColor ?? null).not.toBe(null); // the header text color survives
    expect(sheet.getStyle(3, 3)?.fontWeight ?? null).not.toBe('bold'); // data rows are not bold
  });

  it('the trial undo labels: Designer.formatAsTable then tableToRange', () => {
    const mounted = mountDesigner();
    d = mounted.d;
    d.runUndoable('applyTable', {
      data: {
        row: 1,
        col: 1,
        rowCount: 5,
        colCount: 3,
        style: 'Light1',
        headerRows: 1,
      },
    });
    expect(cmds(d)).toEqual(['Designer.formatAsTable']);
    d.runUndoable('convertTableToRange', { table: 'Table1' });
    expect(cmds(d)).toEqual(['Designer.formatAsTable', 'tableToRange']);
    const sheet = mounted.sheet;
    d.getWorkbook().undoManager().undo(); // undo the conversion: the table is back
    expect(sheet.tables.all().map((t: any) => t.name())).toEqual(['Table1']);
    expect(sheet.getStyle(1, 1)?.fontWeight ?? null).toBe(null); // the baked own-style is undone with it
    expect(cmds(d)).toEqual(['Designer.formatAsTable']);
    d.getWorkbook().undoManager().undo(); // undo the table apply
    expect(sheet.tables.all()).toEqual([]);
    expect(cmds(d)).toEqual([]);
    d.getWorkbook().undoManager().redo();
    expect(sheet.tables.all().map((t: any) => t.name())).toEqual(['Table1']);
    expect(sheet.getActualStyle(1, 1).fontWeight).toBe('bold');
    expect(cmds(d)).toEqual(['Designer.formatAsTable']);
  });

  it('the confirm dialog text matches the trial', () => {
    const mounted = mountDesigner();
    d = mounted.d;
    applyBuiltin(d, 'applyTable', {
      data: {
        row: 1,
        col: 1,
        rowCount: 5,
        colCount: 3,
        style: 'Light1',
        headerRows: 1,
      },
    });
    d.showConvertTableDialog('Table1');
    expect(d.messageBox).toBeTruthy();
    expect(String(d.messageBox.text)).toBe(
      'Do you want to convert the table to a normal range ?',
    );
    expect(String(d.messageBox.title)).toBe('SpreadJS Designer');
    d.closeMessageBox(1); // OK
    expect(mounted.sheet.tables.all()).toEqual([]);
  });
});
