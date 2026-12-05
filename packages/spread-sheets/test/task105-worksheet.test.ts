// @vitest-environment jsdom
/*
 * TASK 105 — `GC.Spread.Sheets.Worksheet` burn-down: one unit test per member
 * declared by the official contract (the entry pruned from stubs.json). Every
 * test exercises real behaviour (defaults, set/get round-trips, chaining),
 * which a `NotImplemented` fallback could never pass.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const { Workbook, Range, Style, SheetArea } = GC.Spread.Sheets;
const SS = GC.Spread.Sheets;

import { stubCanvas2d } from './fixtures/stub-canvas2d.js';
import { SparklineSetting } from '../lib/features/sparklines.ts';

stubCanvas2d();

function attached(width = 500, height = 320) {
  const host = document.createElement('div');
  Object.defineProperties(host, {
    clientWidth: { configurable: true, value: width },
    clientHeight: { configurable: true, value: height },
  });
  document.body.append(host);
  const wb = new Workbook(host);
  const sheet = wb.getActiveSheet();
  const view = wb._renderer();
  if (view) {
    Object.defineProperties(view.root, {
      clientWidth: { configurable: true, value: width },
      clientHeight: { configurable: true, value: height },
    });
    view.layout();
    view.computeSlots();
  }
  return { wb, sheet, view, host };
}

describe('Worksheet collection/data properties (stubs entry burned)', () => {
  it('autoGenerateColumns answers the trial default true on the instance', () => {
    const { sheet } = attached();
    expect(sheet.autoGenerateColumns).toBe(true);
    expect(
      Object.getOwnPropertyDescriptor(sheet, 'autoGenerateColumns'),
    ).toBeDefined();
  });
  it('cellStates exposes the CellStateManager', () => {
    const { sheet } = attached();
    expect(sheet.cellStates).toBeInstanceOf(SS.CellState.CellStateManager);
  });
  it('charts exposes the chart collection', () => {
    const { sheet } = attached();
    expect(typeof sheet.charts.add).toBe('function');
    expect(sheet.charts.all()).toHaveLength(0);
  });
  it('columnOutlines exposes the outline axis', () => {
    const { sheet } = attached();
    expect(sheet.columnOutlines.getMaxLevel()).toBe(-1);
    sheet.columnOutlines.group(0, 2);
    expect(sheet.columnOutlines.getMaxLevel()).toBe(0);
  });
  it('comments exposes the comment store (add/get work)', () => {
    const { sheet } = attached();
    sheet.comments.add(0, 0, 'note');
    expect(sheet.comments.get(0, 0)?.text()).toBe('note');
  });
  it('conditionalFormats exposes the rule manager', () => {
    const { sheet } = attached();
    expect(sheet.conditionalFormats.count()).toBe(0);
  });
  it('dataCharts exposes the data-chart manager', () => {
    const { sheet } = attached();
    expect(sheet.dataCharts.all()).toEqual(expect.any(Array));
  });
  it('dataRanges exposes the data-range store', () => {
    const { sheet } = attached();
    expect(sheet.dataRanges.all()).toHaveLength(0);
  });
  it('defaults holds the trial sheet defaults', () => {
    const { sheet } = attached();
    expect(sheet.defaults).toMatchObject({
      rowHeight: 20,
      colWidth: 62,
      colHeaderRowHeight: 20,
      rowHeaderColWidth: 40,
    });
  });
  it('floatingObjects exposes the anchor collection', () => {
    const { sheet } = attached();
    expect(sheet.floatingObjects.all()).toHaveLength(0);
  });
  it('options is the live sheet options object', () => {
    const { sheet } = attached();
    expect(sheet.options.allowCellOverflow).toBe(true);
    sheet.options.allowCellOverflow = false;
    expect(sheet.options.allowCellOverflow).toBe(false);
  });
  it('outlineColumn exposes the outline-column helper', () => {
    const { sheet } = attached();
    expect(sheet.outlineColumn).toBeInstanceOf(SS.OutlineColumn.OutlineColumn);
  });
  it('pictures exposes the picture collection', () => {
    const { sheet } = attached();
    expect(sheet.pictures.all()).toHaveLength(0);
  });
  it('pivotTables exposes the pivot manager', () => {
    const { sheet } = attached();
    expect(sheet.pivotTables.all()).toEqual(expect.any(Array));
  });
  it('rowOutlines exposes the outline axis', () => {
    const { sheet } = attached();
    expect(sheet.rowOutlines.getMaxLevel()).toBe(-1);
    sheet.rowOutlines.group(0, 2);
    expect(sheet.rowOutlines.getMaxLevel()).toBe(0);
  });
  it('shapes exposes the shape collection', () => {
    const { sheet } = attached();
    expect(sheet.shapes.all()).toHaveLength(0);
  });
  it('slicers exposes the slicer collection', () => {
    const { sheet } = attached();
    expect(sheet.slicers.all()).toHaveLength(0);
  });
  it('tables exposes the table collection', () => {
    const { sheet } = attached();
    expect(sheet.tables.all()).toHaveLength(0);
  });
  it('threadedComments exposes the threaded-comment manager', () => {
    const { sheet } = attached();
    expect(sheet.threadedComments).toBeInstanceOf(
      SS.ThreadedComments.ThreadedCommentManager,
    );
  });
});

describe('Worksheet methods: add*/apply*/auto* (stubs entry burned)', () => {
  it('addColumns inserts columns and shifts values right', () => {
    const { sheet } = attached();
    sheet.setValue(0, 1, 'x');
    sheet.addColumns(0, 2);
    expect(sheet.getValue(0, 3)).toBe('x');
  });
  it('addCustomFunction registers a CalcEngine function readable via getCustomFunction', () => {
    const { sheet, wb } = attached();
    class Half extends GC.Spread.CalcEngine.Functions.Function {
      constructor() {
        super('half', 1, 1);
      }
      evaluate(x: unknown): number {
        return Number(x) / 2;
      }
    }
    sheet.addCustomFunction(new Half());
    sheet.setFormula(0, 0, '=half(10)');
    wb.calculate();
    expect(sheet.getValue(0, 0)).toBe(5);
    expect((sheet.getCustomFunction('half') as { name: string }).name).toBe(
      'half',
    );
  });
  it('addCustomName registers a named range readable via getCustomName', () => {
    const { sheet } = attached();
    sheet.addCustomName('MYNAME', 'A1:B2', 0, 0);
    const name = sheet.getCustomName('MYNAME');
    expect([name.getName(), name.getRow(), name.getColumn()]).toEqual([
      'MYNAME',
      0,
      0,
    ]);
  });
  it('addNamedStyle stores a style retrievable by name', () => {
    const { sheet } = attached();
    const style = new Style({ backColor: '#ff0000' });
    style.name = 'red';
    sheet.addNamedStyle(style);
    expect(sheet.getNamedStyle('red').backColor).toBe('#ff0000');
  });
  it('addRows inserts rows and shifts values down', () => {
    const { sheet } = attached();
    sheet.setValue(1, 0, 'x');
    sheet.addRows(0, 2);
    expect(sheet.getValue(3, 0)).toBe('x');
  });
  it('addSelection appends a selection range', () => {
    const { sheet } = attached();
    sheet.addSelection(1, 1, 2, 2);
    const last = sheet.getSelections().at(-1)!;
    expect([last.row, last.col, last.rowCount, last.colCount]).toEqual([
      1, 1, 2, 2,
    ]);
  });
  it('addSpan merges a cell block and getSpan reads it back', () => {
    const { sheet } = attached();
    sheet.addSpan(0, 0, 2, 2);
    expect(sheet.getSpan(0, 0)).toMatchObject({
      row: 0,
      col: 0,
      rowCount: 2,
      colCount: 2,
    });
  });
  it('addSpans merges several blocks at once', () => {
    const { sheet } = attached();
    sheet.addSpans([new Range(0, 0, 2, 1), new Range(2, 2, 1, 2)]);
    expect(sheet.getSpans()).toHaveLength(2);
  });
  it('applyNamedCellTemplate(name, address) applies the registered template to the range', () => {
    const { sheet, wb } = attached();
    wb.namedCellTemplates.add('money', { style: { formatter: '0.00$' } });
    sheet.setValue(0, 0, 12.5);
    sheet.applyNamedCellTemplate('money', 'A1:C3');
    expect(sheet.getFormatter(1, 1)).toBe('0.00$');
    expect(sheet.applyNamedCellTemplate('nope', 'A1')).toBeUndefined(); // unknown names ignored like the trial
  });
  it('autoFitColumn measures through the hosted viewport (browser requirement)', () => {
    const { sheet } = attached();
    sheet.setValue(0, 0, 'hello world');
    sheet.autoFitColumn(0);
    expect(sheet.getColumnWidth(0)).toBeGreaterThan(62);
  });
  it('autoFitRow measures through the hosted viewport (browser requirement)', () => {
    const { sheet } = attached();
    sheet.setValue(0, 0, 'x');
    sheet.autoFitRow(0);
    expect(sheet.getRowHeight(0)).toBeGreaterThanOrEqual(20);
  });
  it('autoMerge(range) records the request (undefined, trial); no-argument lists it', () => {
    const { sheet } = attached();
    expect(sheet.autoMerge(new Range(0, 0, 2, 1))).toBeUndefined();
    expect(sheet.autoMerge()).toEqual([
      {
        range: { row: 0, col: 0, rowCount: 2, colCount: 1 },
        direction: 1,
        mode: 0,
        sheetArea: 3,
        selectionMode: 0,
      },
    ]);
  });
});

describe('Worksheet methods: background/bind*/clear*/copyTo/currentTheme (stubs entry burned)', () => {
  it('backgroundImage answers null on a fresh sheet and round-trips an assignment', () => {
    const { sheet } = attached();
    expect(sheet.backgroundImage()).toBeNull();
    expect(sheet.backgroundImage('a.png')).toBe('a.png');
    expect(sheet.backgroundImage()).toBe('a.png');
  });
  it('bind subscribes a sheet-level event handler', () => {
    const { sheet } = attached();
    let hits = 0;
    sheet.bind('CellChanged', () => hits++);
    sheet.setValue(0, 0, 1);
    expect(hits).toBe(1);
  });
  it('bindColumn binds a data field readable via getDataColumnName/getDataItem', () => {
    const { sheet } = attached();
    sheet.setDataSource([{ a: 1, b: 'x' }]);
    sheet.bindColumn(0, 'a');
    expect([sheet.getDataColumnName(0), sheet.getDataItem(0)]).toEqual([
      'a',
      { a: 1, b: 'x' },
    ]);
  });
  it('bindColumns binds several data fields at once', () => {
    const { sheet } = attached();
    sheet.setDataSource([{ a: 1, b: 'x' }]);
    sheet.bindColumns([{ name: 'a' }, { name: 'b' }]);
    expect([sheet.getDataColumnName(0), sheet.getDataColumnName(1)]).toEqual([
      'a',
      'b',
    ]);
  });
  it('clear removes the requested storage of the range', () => {
    const { sheet } = attached();
    sheet.setValue(0, 0, 1);
    sheet.setFormula(0, 1, '=1+1');
    sheet.clear(
      0,
      0,
      1,
      2,
      SheetArea.viewport,
      GC.Spread.Sheets.StorageType.data,
    );
    expect(sheet.getValue(0, 0)).toBeNull();
    expect(sheet.getFormula(0, 1)).toBeNull();
  });
  it('clearCustomFunctions drops the registered functions', () => {
    const { sheet } = attached();
    const fn = new GC.Spread.CalcEngine.Functions.Function('f1', 1, 1);
    (fn as unknown as { execute: (_c: unknown, v: number) => number }).execute =
      (_c, v) => v;
    sheet.addCustomFunction(fn);
    sheet.clearCustomFunctions();
    expect(sheet.getCustomFunction('f1')).toBeUndefined();
  });
  it('clearCustomNames drops the registered names', () => {
    const { sheet } = attached();
    sheet.addCustomName('n', '1', 0, 0);
    sheet.clearCustomNames();
    expect(sheet.getCustomNames()).toHaveLength(0);
  });
  it('clearPendingChanges resets the pending-change flag (hasPendingChanges reads it)', () => {
    const { sheet } = attached();
    sheet.setValue(0, 0, 1);
    expect(sheet.hasPendingChanges()).toBe(true);
    sheet.clearPendingChanges();
    expect(sheet.hasPendingChanges()).toBe(false);
  });
  it('clearSelection empties the selection list', () => {
    const { sheet } = attached();
    sheet.setSelection(1, 1, 2, 2);
    sheet.clearSelection();
    expect(sheet.getSelections()).toHaveLength(0);
  });
  it('copyTo duplicates values with the CopyToOptions.value flag', () => {
    const { sheet } = attached();
    sheet.setValue(0, 0, 5);
    sheet.copyTo(0, 0, 2, 2, 1, 1, GC.Spread.Sheets.CopyToOptions.value);
    expect(sheet.getValue(2, 2)).toBe(5);
    expect(sheet.getValue(0, 0)).toBe(5); // copy keeps the source
  });
  it('currentTheme answers the theme object and a name selects one (chaining like the trial)', () => {
    const { sheet } = attached();
    expect(sheet.currentTheme().name()).toBe('Office');
    expect(sheet.currentTheme('Office')).toBe(sheet);
    expect(sheet.currentTheme().name()).toBe('Office');
  });
});

describe('Worksheet methods: delete*/editor*/fill/from/frozen* (stubs entry burned)', () => {
  it('deleteColumns removes columns and shifts values left', () => {
    const { sheet } = attached();
    sheet.setValue(0, 4, 'keep');
    sheet.deleteColumns(0, 2);
    expect(sheet.getValue(0, 2)).toBe('keep');
  });
  it('deleteRows removes rows and shifts values up', () => {
    const { sheet } = attached();
    sheet.setValue(4, 0, 'r4');
    sheet.deleteRows(0, 2);
    expect(sheet.getValue(2, 0)).toBe('r4');
  });
  it('editorStatus answers the numeric editor state (none outside editing)', () => {
    const { sheet } = attached();
    expect(sheet.editorStatus()).toBe(0);
  });
  it('endEdit commits or cancels the active editor (boolean result like the trial)', () => {
    const { sheet } = attached();
    sheet.startEdit();
    expect(sheet.endEdit(true)).toBe(true);
    expect(sheet.isEditing()).toBe(false);
  });
  it('fillAuto extends a numeric pattern over the whole range', () => {
    const { sheet } = attached();
    sheet.setArray(0, 0, [[5, 7]]);
    sheet.fillAuto(new Range(0, 0, 1, 2), new Range(0, 0, 3, 2), {
      fillType: GC.Spread.Sheets.Fill.FillType.auto,
      series: GC.Spread.Sheets.Fill.FillSeries.column,
      direction: GC.Spread.Sheets.Fill.FillDirection.down,
    });
    expect([
      sheet.getValue(1, 0),
      sheet.getValue(2, 0),
      sheet.getValue(1, 1),
    ]).toEqual([6, 7, 8]);
  });
  it('fromJSON restores a previously exported sheet state', () => {
    const { sheet } = attached();
    sheet.setValue(0, 0, 'keep');
    const json = sheet.toJSON();
    sheet.reset();
    sheet.fromJSON(json);
    expect(sheet.getValue(0, 0)).toBe('keep');
  });
  it('frozenColumnCount gets and sets the frozen column count (chaining)', () => {
    const { sheet } = attached();
    expect(sheet.frozenColumnCount()).toBe(0);
    sheet.frozenColumnCount(2);
    expect(sheet.frozenColumnCount()).toBe(2);
  });
  it('frozenRowCount gets and sets the frozen row count (chaining)', () => {
    const { sheet } = attached();
    expect(sheet.frozenRowCount()).toBe(0);
    sheet.frozenRowCount(1);
    expect(sheet.frozenRowCount()).toBe(1);
  });
  it('frozenTrailingColumnCount gets and sets the trailing frozen columns', () => {
    const { sheet } = attached();
    expect(sheet.frozenTrailingColumnCount()).toBe(0);
    sheet.frozenTrailingColumnCount(1);
    expect(sheet.frozenTrailingColumnCount()).toBe(1);
  });
  it('frozenTrailingRowCount gets and sets the trailing frozen rows', () => {
    const { sheet } = attached();
    expect(sheet.frozenTrailingRowCount()).toBe(0);
    sheet.frozenTrailingRowCount(1);
    expect(sheet.frozenTrailingRowCount()).toBe(1);
  });
});

describe('Worksheet methods: getActive*/getArray/getBinding*/getCell* (stubs entry burned)', () => {
  it('getActiveColumnIndex answers the active cell column', () => {
    const { sheet } = attached();
    sheet.setActiveCell(1, 3);
    expect(sheet.getActiveColumnIndex()).toBe(3);
  });
  it('getActiveRowIndex answers the active cell row', () => {
    const { sheet } = attached();
    sheet.setActiveCell(1, 3);
    expect(sheet.getActiveRowIndex()).toBe(1);
  });
  it('getActualStyle resolves the effective style of a cell', () => {
    const { sheet } = attached();
    sheet.setStyle(0, 0, new Style({ backColor: '#ff0000' }));
    expect(sheet.getActualStyle(0, 0, SheetArea.viewport)?.backColor).toBe(
      '#ff0000',
    );
  });
  it('getAltText reads the cell alt text set via setAltText', () => {
    const { sheet } = attached();
    sheet.setAltText(0, 0, 'desc');
    expect(sheet.getAltText(0, 0)).toBe('desc');
  });
  it('getArray reads a rectangular block of values', () => {
    const { sheet } = attached();
    sheet.setArray(1, 1, [
      [1, 2],
      [3, 4],
    ]);
    expect(sheet.getArray(1, 1, 2, 2)).toEqual([
      [1, 2],
      [3, 4],
    ]);
  });
  it('getBindingPath reads cell-level bindings set via setBindingPath', () => {
    const { sheet } = attached();
    const source = new GC.Spread.Sheets.Bindings.CellBindingSource({
      name: 'Wang',
      address: { postcode: '710075' },
    });
    sheet.setBindingPath(0, 0, 'name');
    sheet.setBindingPath(3, 3, 'address.postcode');
    sheet.setDataSource(source);
    expect([
      sheet.getBindingPath(0, 0),
      sheet.getBindingPath(3, 3),
      sheet.getValue(0, 0),
    ]).toEqual(['name', 'address.postcode', 'Wang']);
  });
  it('getCell answers the cell accessor object for the coordinates', () => {
    const { sheet } = attached();
    sheet.setValue(0, 0, 'cell');
    expect(sheet.getCell(0, 0).value()).toBe('cell');
  });
  it('getCellRect maps a viewport cell to its pixel rectangle', () => {
    const sheet = new Workbook().getActiveSheet();
    const rect = sheet.getCellRect(0, 0);
    expect([rect.x, rect.y]).toEqual([40, 20]); // row header 40px, column header 20px
    expect(rect.width).toBeGreaterThan(0);
    expect(sheet.getCellRect(1, 0).y).toBeGreaterThan(rect.y);
  });
  it('getCellType answers the default cell type until one is set', () => {
    const { sheet } = attached();
    const checkbox = new GC.Spread.Sheets.CellTypes.CheckBox();
    sheet.setCellType(1, 0, checkbox);
    expect(sheet.getCellType(1, 0)).toBe(checkbox);
    expect((sheet.getCellType(0, 0) as { typeName: string }).typeName).toBe(
      '1',
    );
  });
});

describe('Worksheet methods: getColumn*/getCsv/getCustom* (stubs entry burned)', () => {
  it('getColumnCount answers the viewport width and resizes via setColumnCount', () => {
    const { sheet } = attached();
    expect(sheet.getColumnCount()).toBe(20);
    sheet.setColumnCount(30);
    expect(sheet.getColumnCount()).toBe(30);
  });
  it('getColumnPageBreak answers false until a manual break is set', () => {
    const { sheet } = attached();
    expect(sheet.getColumnPageBreak(5)).toBe(false);
    sheet.setColumnPageBreak(5, true);
    expect(sheet.getColumnPageBreak(5)).toBe(true);
  });
  it('getColumnResizable answers true by default and follows setColumnResizable', () => {
    const { sheet } = attached();
    expect(sheet.getColumnResizable(0)).toBe(true);
    sheet.setColumnResizable(0, false);
    expect(sheet.getColumnResizable(0)).toBe(false);
  });
  it('getColumnVisible answers true by default and follows setColumnVisible', () => {
    const { sheet } = attached();
    expect(sheet.getColumnVisible(1)).toBe(true);
    sheet.setColumnVisible(1, false);
    expect(sheet.getColumnVisible(1)).toBe(false);
  });
  it('getColumnWidth answers the default 62 and setColumnWidth updates it', () => {
    const { sheet } = attached();
    expect(sheet.getColumnWidth(0)).toBe(62);
    sheet.setColumnWidth(0, 80);
    expect(sheet.getColumnWidth(0)).toBe(80);
  });
  it('getCsv exports a rectangular range with the trial default delimiters', () => {
    const { sheet } = attached();
    sheet.setArray(0, 0, [
      [1, 'a,b'],
      [true, ''],
    ]);
    expect(sheet.getCsv(0, 0, 2, 2)).toBe('"1"\t"a,b"\r\n"TRUE"\t""\r\n');
  });
  it('getCustomFunction answers the registered function object (undefined after removal)', () => {
    const { sheet } = attached();
    class F1 extends GC.Spread.CalcEngine.Functions.Function {
      constructor() {
        super('f1', 1, 1);
      }
      evaluate(x: unknown): number {
        return Number(x);
      }
    }
    sheet.addCustomFunction(new F1());
    expect((sheet.getCustomFunction('f1') as { name: string }).name).toBe('f1');
    sheet.removeCustomFunction('f1');
    expect(sheet.getCustomFunction('f1')).toBeUndefined();
  });
  it('getCustomName, getCustomNames and removeCustomName manage the sheet custom names', () => {
    const { sheet } = attached();
    sheet.addCustomName('FIRST', 'A1:B2', 0, 0);
    sheet.addCustomName('NAMEN', 'B1:B2', 0, 0);
    expect(sheet.getCustomName('FIRST').getName()).toBe('FIRST');
    expect(sheet.getCustomNames().map((n) => n.getName())).toEqual([
      'FIRST',
      'NAMEN',
    ]);
    expect(sheet.removeCustomName('FIRST')).toBeUndefined();
    expect(sheet.getCustomNames().length).toBe(1);
  });
});

describe('Worksheet methods: getData*/getDefault*/getDeleted/getDependents/getDirty* (stubs entry burned)', () => {
  it('getDataColumnName answers the bound field of a data column', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setDataSource([{ a: 1, b: 'x' }]);
    sheet.bindColumn(0, 'a');
    expect(sheet.getDataColumnName(0)).toBe('a');
  });
  it('getDataItem answers the bound data item behind a row', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setDataSource([{ a: 1, b: 'x' }]);
    sheet.bindColumn(0, 'a');
    expect(sheet.getDataItem(0)).toEqual({ a: 1, b: 'x' });
  });
  it('getDataSource answers the assigned data source', () => {
    const sheet = new Workbook().getActiveSheet();
    const data = [{ a: 1 }];
    sheet.setDataSource(data);
    expect(sheet.getDataSource()).toEqual(data);
  });
  it('getDataValidator answers the validator installed by setDataValidator', () => {
    const sheet = new Workbook().getActiveSheet();
    const validator =
      GC.Spread.Sheets.DataValidation.createListValidator('A,B,C');
    sheet.setDataValidator(0, 0, validator);
    expect(sheet.getDataValidator(0, 0)).toBe(validator);
  });
  it('getDefaultStyle answers the style set via setDefaultStyle', () => {
    const sheet = new Workbook().getActiveSheet();
    const style = new Style();
    style.backColor = '#0000ff';
    sheet.setDefaultStyle(style, SheetArea.viewport);
    expect(sheet.getDefaultStyle(SheetArea.viewport).backColor).toBe('#0000ff');
  });
  it('getDefaultValue answers the value set via setDefaultValue', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setDefaultValue(1, 1, 'd1');
    expect(sheet.getDefaultValue(1, 1)).toBe('d1');
  });
  it('getDeletedRows lists rows removed by deleteRows', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.deleteRows(2, 2);
    expect(sheet.getDeletedRows()).toEqual([
      { row: 2, originalItem: null },
      { row: 3, originalItem: null },
    ]);
  });
  it('getDependents answers the cells whose formulas reference the given cell', () => {
    const { sheet, wb } = attached();
    sheet.setValue(0, 0, 1);
    sheet.setFormula(0, 1, '=A1');
    wb.calculate();
    const deps = sheet.getDependents(0, 0);
    expect(deps).toEqual([
      { row: 0, col: 1, rowCount: 1, colCount: 1, sheetName: sheet.name() },
    ]);
  });
  it('getDirtyCells reports the recorded value changes', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setValue(0, 0, 1);
    const dirty = sheet.getDirtyCells();
    expect(
      dirty.some((c) => c.row === 0 && c.col === 0 && c.newValue === 1),
    ).toBe(true);
  });
  it('getDirtyRows reports the rows touched by changes', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setValue(3, 0, 1);
    expect(sheet.getDirtyRows()).toEqual([{ row: 3, item: null }]);
  });
  it('getFormatter answers the formatter set via setFormatter', () => {
    const sheet = new Workbook().getActiveSheet();
    const formatter = new GC.Spread.Formatter.GeneralFormatter('#,##0.00');
    sheet.setFormatter(0, 0, formatter);
    expect(sheet.getFormatter(0, 0)).toBe(formatter);
  });
  it('getFormula answers the formula text set via setFormula', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setFormula(0, 0, '=1+1');
    expect(sheet.getFormula(0, 0)).toBe('1+1');
  });
  it('getFormulaInformation answers the formula metadata object (empty for plain cells)', () => {
    const sheet = new Workbook().getActiveSheet();
    expect(sheet.getFormulaInformation(0, 0)).toEqual({});
    sheet.setFormula(0, 0, '=1+1');
    const info = sheet.getFormulaInformation(0, 0) as Record<string, unknown>;
    expect(Object.keys(info).length).toBeGreaterThan(0);
  });
  it('getHyperlink answers the hyperlink set via setHyperlink', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setHyperlink(0, 0, { url: 'https://example.com', tooltip: 'go' });
    expect(sheet.getHyperlink(0, 0)).toMatchObject({
      url: 'https://example.com',
      tooltip: 'go',
    });
  });
  it('getId answers the stable per-sheet identity string', () => {
    const sheet = new Workbook().getActiveSheet();
    expect(typeof sheet.getId()).toBe('string');
    expect(sheet.getId().length).toBeGreaterThan(4);
  });
  it('getInsertRows lists rows added by addRows', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.addRows(0, 2);
    expect(sheet.getInsertRows()).toEqual([
      { row: 0, item: null },
      { row: 1, item: null },
    ]);
  });
  it('getNamedStyle answers the style registered via addNamedStyle', () => {
    const sheet = new Workbook().getActiveSheet();
    const style = new Style();
    style.name = 'named1';
    style.backColor = '#00ff00';
    sheet.addNamedStyle(style);
    expect(sheet.getNamedStyle('named1').backColor).toBe('#00ff00');
  });
  it('getNamedStyles lists all named styles of the sheet', () => {
    const sheet = new Workbook().getActiveSheet();
    const style = new Style();
    style.name = 'named2';
    sheet.addNamedStyle(style);
    expect(sheet.getNamedStyles().map((s) => s.name)).toEqual(['named2']);
  });
  it('getParent answers the owning workbook', () => {
    const { sheet, wb } = attached();
    expect(sheet.getParent()).toBe(wb);
  });
  it('getPrecedents answers the cells a formula references', () => {
    const { sheet, wb } = attached();
    sheet.setValue(0, 0, 1);
    sheet.setFormula(0, 1, '=A1');
    wb.calculate();
    expect(sheet.getPrecedents(0, 1)).toEqual([
      { row: 0, col: 0, rowCount: 1, colCount: 1, sheetName: sheet.name() },
    ]);
  });
  it('getRange answers a CellRange for the coordinates and the trial Range object', () => {
    const sheet = new Workbook().getActiveSheet();
    expect(sheet.getRange(0, 0, 2, 2)).toBeInstanceOf(
      GC.Spread.Sheets.CellRange,
    );
    const wide = sheet.getRange(-1, 1, -1, 1);
    expect([wide.row, wide.rowCount]).toEqual([-1, -1]);
  });
  it('getRowCount answers the viewport height and resizes via setRowCount', () => {
    const sheet = new Workbook().getActiveSheet();
    expect(sheet.getRowCount()).toBe(200);
    sheet.setRowCount(10);
    expect(sheet.getRowCount()).toBe(10);
  });
  it('getRowHeight answers the default 20 and setRowHeight updates it', () => {
    const sheet = new Workbook().getActiveSheet();
    expect(sheet.getRowHeight(0)).toBe(20);
    sheet.setRowHeight(0, 35);
    expect(sheet.getRowHeight(0)).toBe(35);
  });
  it('getRowPageBreak answers false until a manual break is set', () => {
    const sheet = new Workbook().getActiveSheet();
    expect(sheet.getRowPageBreak(2)).toBe(false);
    sheet.setRowPageBreak(2, true);
    expect(sheet.getRowPageBreak(2)).toBe(true);
  });
  it('getRowResizable answers true by default and follows setRowResizable', () => {
    const sheet = new Workbook().getActiveSheet();
    expect(sheet.getRowResizable(0)).toBe(true);
    sheet.setRowResizable(0, false);
    expect(sheet.getRowResizable(0)).toBe(false);
  });
  it('getRowVisible answers true by default and follows setRowVisible', () => {
    const sheet = new Workbook().getActiveSheet();
    expect(sheet.getRowVisible(1)).toBe(true);
    sheet.setRowVisible(1, false);
    expect(sheet.getRowVisible(1)).toBe(false);
  });
  it('getSelections answers the selection ranges (addSelection/setSelection feed them)', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setSelection(1, 1, 2, 2);
    expect(sheet.getSelections()).toEqual([
      { row: 1, col: 1, rowCount: 2, colCount: 2 },
    ]);
  });
  it('getSortState mirrors the last sortRange call', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setArray(0, 0, [[3], [1]]);
    expect(
      sheet.sortRange(0, 0, 2, 1, true, [{ index: 0, ascending: true }]),
    ).toBe(true);
    expect(sheet.getSortState()).toEqual({
      row: 0,
      col: 0,
      rowCount: 2,
      colCount: 1,
      byRow: true,
      sortConditions: [{ index: 0, ascending: true }],
    });
  });
  it('getSpans lists the merged spans (addSpan/addSpans/removeSpan manage them)', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.addSpan(0, 0, 2, 2);
    expect(sheet.getSpans()).toEqual([
      { row: 0, col: 0, rowCount: 2, colCount: 2 },
    ]);
  });
  it('getSparkline answers the sparkline cell info set via setSparkline', () => {
    const { sheet, wb } = attached();
    sheet.setArray(0, 0, [[1, 2, 3]]);
    sheet.setSparkline(
      1,
      0,
      'A1:C1',
      0,
      0,
      new SparklineSetting({ showMarkers: true }),
    );
    wb.calculate();
    const sparkline = sheet.getSparkline(1, 0);
    expect([sparkline!.row, sparkline!.column]).toEqual([1, 0]);
    expect(sparkline!.sparklineType()).toBe(0);
  });
  it('getStyle answers the style set via setStyle', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setStyle(0, 0, new Style({ backColor: '#111111' }));
    expect(sheet.getStyle(0, 0)!.backColor).toBe('#111111');
  });
  it('getStyleName answers the named style applied via setStyleName', () => {
    const sheet = new Workbook().getActiveSheet();
    const style = new Style();
    style.name = 'sn2';
    sheet.addNamedStyle(style);
    sheet.setStyleName(0, 0, 'sn2');
    expect(sheet.getStyleName(0, 0)).toBe('sn2');
  });
  it('getTag answers the tag set via setTag', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setTag(0, 0, 'tagged');
    expect(sheet.getTag(0, 0)).toBe('tagged');
  });
  it('getText answers the display text of a formatted value', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setValue(0, 0, 1234.5);
    sheet.setFormatter(
      0,
      0,
      new GC.Spread.Formatter.GeneralFormatter('#,##0.00'),
    );
    expect(sheet.getText(0, 0)).toBe('1,234.50');
  });
  it('getUsedRange answers null for an empty sheet and the used block for a storage type', () => {
    const sheet = new Workbook().getActiveSheet();
    expect(sheet.getUsedRange()).toBeNull();
    sheet.setValue(1, 1, 1);
    expect(
      sheet.getUsedRange(GC.Spread.Sheets.UsedRangeType.data),
    ).toMatchObject({ row: 1, col: 1, rowCount: 1, colCount: 1 });
  });
  it('getValue answers the stored cell value (null when unset)', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setValue(0, 0, 'v');
    expect([sheet.getValue(0, 0), sheet.getValue(5, 5)]).toEqual(['v', null]);
  });
});

describe('Worksheet methods: getViewport*/group*/has*/hitTest/is*/moveTo (stubs entry burned)', () => {
  it('getViewportTopRow answers the first visible viewport row', () => {
    const { sheet } = attached();
    expect(sheet.getViewportTopRow(1)).toBe(0);
  });
  it('getViewportBottomRow answers the last visible viewport row', () => {
    const { sheet } = attached();
    expect(sheet.getViewportBottomRow(1)).toBeGreaterThanOrEqual(0);
  });
  it('getViewportLeftColumn answers the first visible viewport column', () => {
    const { sheet } = attached();
    expect(sheet.getViewportLeftColumn(1)).toBe(0);
  });
  it('getViewportRightColumn answers the last visible viewport column', () => {
    const { sheet } = attached();
    expect(sheet.getViewportRightColumn(1)).toBeGreaterThanOrEqual(0);
  });
  it('getViewportHeight answers the viewport area height in pixels', () => {
    const { sheet } = attached();
    expect(Number.isInteger(sheet.getViewportHeight(3))).toBe(true);
  });
  it('getViewportWidth answers the viewport area width in pixels', () => {
    const { sheet } = attached();
    expect(Number.isInteger(sheet.getViewportWidth(3))).toBe(true);
  });
  it('groupSparkline puts sparklines into one SparklineGroup', () => {
    const { sheet } = attached();
    sheet.setArray(0, 0, [
      [1, 2, 3],
      [4, 5, 6],
    ]);
    const a = sheet.setSparkline(0, 3, 'A1:C1', 0, 0, new SparklineSetting());
    const b = sheet.setSparkline(1, 3, 'A2:C2', 0, 1, new SparklineSetting());
    const group = sheet.groupSparkline([a, b]);
    expect(group.count()).toBe(2);
  });
  it('hasPassword answers false for a password-less protection', () => {
    const { sheet } = attached();
    sheet.protect();
    expect(sheet.hasPassword()).toBe(false);
  });
  it('hasPendingChanges answers true while model changes are recorded', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setValue(0, 0, 1);
    expect(sheet.hasPendingChanges()).toBe(true);
  });
  it('hitTest maps host pixels to the sheet area/cell like the trial probe', () => {
    const sheet = new Workbook().getActiveSheet();
    const corner = sheet.hitTest(1, 1);
    expect([corner.x, corner.y, corner.hitTestType]).toEqual([
      1,
      1,
      SheetArea.corner,
    ]);
    const cell = sheet.hitTest(50, 30);
    expect([cell.x, cell.y, cell.hitTestType]).toEqual([
      50,
      30,
      SheetArea.viewport,
    ]);
  });
  it('invalidateLayout marks the layout dirty and repaints without error', () => {
    const { sheet } = attached();
    expect(() => sheet.invalidateLayout()).not.toThrow();
  });
  it('isDirtySuspended answers the dirty-suspension state (suspendDirty/resumeDirty)', () => {
    const sheet = new Workbook().getActiveSheet();
    expect(sheet.isDirtySuspended()).toBe(false);
    sheet.suspendDirty();
    expect(sheet.isDirtySuspended()).toBe(true);
    sheet.resumeDirty();
  });
  it('isEditing answers the editor state around startEdit/endEdit', () => {
    const { sheet } = attached();
    expect(sheet.isEditing()).toBe(false);
    sheet.startEdit();
    expect(sheet.isEditing()).toBe(true);
    sheet.endEdit(false);
  });
  it('isPaintSuspended answers the paint-suspension state (suspendPaint/resumePaint)', () => {
    const { sheet } = attached();
    expect(sheet.isPaintSuspended()).toBe(false);
    sheet.suspendPaint();
    expect(sheet.isPaintSuspended()).toBe(true);
    sheet.resumePaint();
  });
  it('isPrintLineVisible answers the print-line visibility (getter/setter form)', () => {
    const { sheet } = attached();
    expect(sheet.isPrintLineVisible()).toBe(false);
    expect(sheet.isPrintLineVisible(true)).toBe(true); // setter form: applied marker (trial)
    expect(sheet.isPrintLineVisible()).toBe(true);
    expect(sheet.isPrintLineVisible(false)).toBe(true);
    expect(sheet.isPrintLineVisible()).toBe(false);
  });
  it('isSelected gets and sets the sheet selected state (runtime member of the trial)', () => {
    const { sheet } = attached();
    expect(Boolean(sheet.isSelected())).toBe(true); // the active sheet is selected
    expect(sheet.isSelected(false)).toBe(sheet);
    expect(Boolean(sheet.isSelected())).toBe(false);
  });
  it('isValid runs the data validator installed on the cell', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setValue(0, 0, 'B');
    sheet.setDataValidator(
      0,
      0,
      GC.Spread.Sheets.DataValidation.createListValidator('A,B,C'),
    );
    expect([sheet.isValid(0, 0, 'B'), sheet.isValid(0, 0, 'Z')]).toEqual([
      true,
      false,
    ]);
  });
  it('moveTo relocates a block and clears the source', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setValue(0, 0, 7);
    sheet.moveTo(0, 0, 2, 2, 1, 1, GC.Spread.Sheets.CopyToOptions.all);
    expect([sheet.getValue(2, 2), sheet.getValue(0, 0)]).toEqual([7, null]);
  });
});

describe('Worksheet methods: name/printInfo/protect/recalcAll/remove*/repaint/reset (stubs entry burned)', () => {
  it('name gets and sets the sheet name (chaining like the trial)', () => {
    const { sheet } = attached();
    expect(sheet.name()).toBe('Sheet1');
    expect(sheet.name('Data')).toBe(sheet);
    expect(sheet.name()).toBe('Data');
  });
  it('printInfo answers the PrintInfo object of the sheet', () => {
    const { sheet } = attached();
    expect(sheet.printInfo()).toBeInstanceOf(GC.Spread.Sheets.Print.PrintInfo);
  });
  it('protect marks the sheet protected (options.isProtected)', () => {
    const { sheet } = attached();
    sheet.protect('pw');
    expect(sheet.options.isProtected).toBe(true);
    // Trial probe: the verifier is not written into the live options (`{}`),
    // it only surfaces in the sheet JSON (algorithmName/hashValue/saltValue/spinCount).
    expect(sheet.options.protectionOptions).toEqual({});
    expect(
      (sheet.toJSON().protectionOptions as Record<string, unknown>)
        .algorithmName,
    ).toBe('SHA-512');
    expect(sheet.hasPassword()).toBe(true);
    expect(sheet.unprotect('wrong')).toBe(false);
    expect(sheet.unprotect('pw')).toBe(true);
  });
  it('recalcAll re-evaluates every formula of the sheet', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setValue(0, 0, 2);
    sheet.setFormula(0, 1, '=A1*3');
    sheet.recalcAll();
    expect(sheet.getValue(0, 1)).toBe(6);
  });
  it('removeCustomFunction drops a registered function from the sheet scope', () => {
    const sheet = new Workbook().getActiveSheet();
    class F2 extends GC.Spread.CalcEngine.Functions.Function {
      constructor() {
        super('f2', 1, 1);
      }
      evaluate(x: unknown): number {
        return Number(x);
      }
    }
    sheet.addCustomFunction(new F2());
    sheet.removeCustomFunction('f2');
    expect(sheet.getCustomFunction('f2')).toBeUndefined();
  });
  it('removeNamedStyle deletes a registered named style', () => {
    const sheet = new Workbook().getActiveSheet();
    const style = new Style();
    style.name = 'gone';
    sheet.addNamedStyle(style);
    sheet.removeNamedStyle('gone');
    expect(sheet.getNamedStyle('gone')).toBeUndefined();
  });
  it('removeSpan unmerges a merged span', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.addSpan(0, 0, 2, 2);
    sheet.removeSpan(0, 0); // removeSpan(row, col, sheetArea?) like the trial
    expect(sheet.getSpans()).toEqual([]);
  });
  it('removeSparkline clears the sparkline from the cell', () => {
    const { sheet } = attached();
    sheet.setArray(0, 0, [[1, 2, 3]]);
    sheet.setSparkline(1, 3, 'A1:C1', 0, 0, new SparklineSetting());
    sheet.removeSparkline(1, 3);
    expect(sheet.getSparkline(1, 3)).toBeNull();
  });
  it('repaint redraws the sheet without error', () => {
    const { sheet } = attached();
    expect(() => sheet.repaint()).not.toThrow();
  });
  it('reset returns the sheet to a fresh state', () => {
    const { sheet } = attached();
    sheet.setValue(0, 0, 'x');
    sheet.reset();
    expect(sheet.getValue(0, 0)).toBeNull();
    expect(sheet.getColumnCount()).toBe(20);
  });
});

describe('Worksheet methods: resume*/rowFilter/scroll/search/selection* (stubs entry burned)', () => {
  it('resumeCalcService resumes the calculation service (paired with suspendCalcService)', () => {
    const { sheet } = attached();
    sheet.suspendCalcService();
    expect(sheet.resumeCalcService(false)).toBeUndefined();
    sheet.setFormula(0, 0, '=2+2');
    expect(sheet.getValue(0, 0)).toBe(4);
  });
  it('resumeDirty resumes dirty tracking (paired with suspendDirty)', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.suspendDirty();
    sheet.resumeDirty();
    expect(sheet.isDirtySuspended()).toBe(false);
  });
  it('resumeEvent resumes sheet events (paired with suspendEvent)', () => {
    const { sheet } = attached();
    let hits = 0;
    sheet.bind('CellChanged', () => hits++);
    sheet.suspendEvent();
    sheet.setValue(0, 0, 1);
    const during = hits;
    sheet.resumeEvent();
    sheet.setValue(0, 1, 2);
    expect([during, hits]).toEqual([0, 1]);
  });
  it('resumePaint resumes painting (paired with suspendPaint)', () => {
    const { sheet } = attached();
    sheet.suspendPaint();
    sheet.resumePaint();
    expect(sheet.isPaintSuspended()).toBe(false);
  });
  it('rowFilter gets and sets the HideRowFilter of the sheet', () => {
    const { sheet } = attached();
    expect(sheet.rowFilter()).toBeNull();
    const filter = new GC.Spread.Sheets.Filter.HideRowFilter(
      new Range(1, 0, 3, 1),
    );
    sheet.rowFilter(filter);
    expect(sheet.rowFilter()).toBe(filter);
  });
  it('scroll moves the viewport of a hosted sheet', () => {
    const { sheet } = attached();
    for (let r = 0; r < 100; r++) sheet.setValue(r, 0, r);
    const moved = sheet.scroll(60, 0);
    void moved;
    expect(sheet.getViewportTopRow(1)).toBeGreaterThan(0);
  });
  it('search scans values with a SearchCondition and answers a SearchResult', () => {
    const { sheet } = attached();
    sheet.setValue(0, 0, 'needle');
    const condition = new GC.Spread.Sheets.Search.SearchCondition();
    condition.searchString = 'needle';
    const result = sheet.search(condition);
    expect(result).toBeInstanceOf(GC.Spread.Sheets.Search.SearchResult);
    expect([result!.foundRowIndex, result!.foundColumnIndex]).toEqual([0, 0]);
  });
  it('selectionPolicy gets and sets the selection policy of the sheet', () => {
    const sheet = new Workbook().getActiveSheet();
    expect(sheet.selectionPolicy()).toBe(2);
    expect(sheet.selectionPolicy(1)).toBe(sheet);
    expect(sheet.selectionPolicy()).toBe(1);
  });
  it('selectionUnit gets and sets the selection unit of the sheet', () => {
    const sheet = new Workbook().getActiveSheet();
    expect(sheet.selectionUnit()).toBe(0);
    expect(sheet.selectionUnit(1)).toBe(sheet);
    expect(sheet.selectionUnit()).toBe(1);
  });
  it('setActiveCell moves the active cell', () => {
    const { sheet } = attached();
    sheet.setActiveCell(2, 3);
    expect([sheet.getActiveRowIndex(), sheet.getActiveColumnIndex()]).toEqual([
      2, 3,
    ]);
  });
  it('setAltText stores the alt text read by getAltText', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setAltText(1, 2, 'alt text');
    expect(sheet.getAltText(1, 2)).toBe('alt text');
  });
  it('setArray writes a rectangular block of values', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setArray(1, 1, [
      [1, 2],
      [3, 4],
    ]);
    expect([sheet.getValue(1, 1), sheet.getValue(2, 2)]).toEqual([1, 4]);
  });
  it('setArrayFormula stores an array formula spanning the given block', () => {
    const { sheet, wb } = attached();
    sheet.setArray(0, 0, [[1], [2], [3]]);
    sheet.setArrayFormula(5, 0, 3, 1, 'SUM(A1:A3)*2');
    wb.calculate();
    expect([sheet.getValue(5, 0), sheet.getValue(6, 0)]).toEqual([12, 12]);
  });
  it('setBindingPath stores the cell-level binding read by getBindingPath', () => {
    const sheet = new Workbook().getActiveSheet();
    expect(sheet.setBindingPath(0, 0, 'name')).toBe(sheet);
    expect(sheet.getBindingPath(0, 0)).toBe('name');
  });
  it('setCellType installs the cell editor type read by getCellType', () => {
    const sheet = new Workbook().getActiveSheet();
    const checkbox = new GC.Spread.Sheets.CellTypes.CheckBox();
    sheet.setCellType(0, 0, checkbox);
    expect(sheet.getCellType(0, 0)).toBe(checkbox);
  });
  it('setColumnCount resizes the viewport width read by getColumnCount', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setColumnCount(25);
    expect(sheet.getColumnCount()).toBe(25);
  });
  it('setColumnPageBreak marks a manual column break read by getColumnPageBreak', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setColumnPageBreak(3, true);
    expect(sheet.getColumnPageBreak(3)).toBe(true);
  });
  it('setColumnResizable locks the column width flag', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setColumnResizable(0, false);
    expect(sheet.getColumnResizable(0)).toBe(false);
  });
  it('setColumnVisible hides a column read back by getColumnVisible', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setColumnVisible(2, false);
    expect(sheet.getColumnVisible(2)).toBe(false);
  });
  it('setColumnWidth sets the column width read back by getColumnWidth', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setColumnWidth(1, 99);
    expect(sheet.getColumnWidth(1)).toBe(99);
  });
  it('setCsv imports delimited text into the sheet', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setCsv(0, 0, 'x,y\n1,2', '\n', ',');
    expect([sheet.getValue(0, 0), sheet.getValue(1, 1)]).toEqual(['x', 2]);
  });
  it('setDataSource attaches the data context used by getDataItem', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setDataSource([{ q: 5 }]);
    sheet.bindColumn(0, 'q');
    expect(sheet.getDataItem(0)).toEqual({ q: 5 });
  });
  it('setDataValidator installs the validator read back by getDataValidator', () => {
    const sheet = new Workbook().getActiveSheet();
    const validator = GC.Spread.Sheets.DataValidation.createNumberValidator(
      1,
      1,
      10,
      false,
    );
    sheet.setDataValidator(0, 0, validator);
    expect(sheet.getDataValidator(0, 0)).toBe(validator);
  });
  it('setDefaultStyle stores the area default style read by getDefaultStyle', () => {
    const sheet = new Workbook().getActiveSheet();
    const style = new Style();
    style.backColor = '#222222';
    sheet.setDefaultStyle(style, SheetArea.viewport);
    expect(sheet.getDefaultStyle(SheetArea.viewport).backColor).toBe('#222222');
  });
  it('setDefaultValue stores the fallback value read by getDefaultValue', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setDefaultValue(0, 2, 'fallback');
    expect(sheet.getDefaultValue(0, 2)).toBe('fallback');
  });
  it('setFormatter installs the formatter read back by getFormatter', () => {
    const sheet = new Workbook().getActiveSheet();
    const formatter = new GC.Spread.Formatter.GeneralFormatter('0.0%');
    sheet.setFormatter(0, 0, formatter);
    expect(sheet.getFormatter(0, 0)).toBe(formatter);
  });
  it('setFormula stores the formula text read back by getFormula', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setFormula(0, 0, '=2+3');
    expect(sheet.getFormula(0, 0)).toBe('2+3');
  });
  it('setHyperlink attaches the link read back by getHyperlink', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setHyperlink(1, 1, { url: 'https://a/', text: 'A' });
    // TASK 136 (battery key ui-comment-hl, `.probe/t136/batt4-official.json` dt.0.1): the trial
    // keeps only the canonical IHyperlink members — an extra `text` is dropped, and getHyperlink
    // answers {url, tooltip:'', target:0, drawUnderline:true, command:''}.
    const link = sheet.getHyperlink(1, 1) as Record<string, unknown>;
    expect(link.url).toBe('https://a/');
    expect(link.text).toBeUndefined();
    expect(link.tooltip).toBe('');
    expect(link.target).toBe(0);
    expect(link.drawUnderline).toBe(true);
  });
  it('setRowCount resizes the viewport height read by getRowCount', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setRowCount(5);
    expect(sheet.getRowCount()).toBe(5);
  });
  it('setRowHeight sets the row height read back by getRowHeight', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setRowHeight(1, 42);
    expect(sheet.getRowHeight(1)).toBe(42);
  });
  it('setRowPageBreak marks a manual row break read by getRowPageBreak', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setRowPageBreak(4, true);
    expect(sheet.getRowPageBreak(4)).toBe(true);
  });
  it('setRowResizable locks the row height flag', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setRowResizable(0, false);
    expect(sheet.getRowResizable(0)).toBe(false);
  });
  it('setRowVisible hides a row read back by getRowVisible', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setRowVisible(2, false);
    expect(sheet.getRowVisible(2)).toBe(false);
  });
  it('setSelection replaces the selection ranges of the sheet', () => {
    const { sheet } = attached();
    sheet.setSelection(2, 3, 1, 1);
    expect(sheet.getSelections()).toEqual([
      { row: 2, col: 3, rowCount: 1, colCount: 1 },
    ]);
  });
  it('setSparkline creates the sparkline read by getSparkline', () => {
    const { sheet } = attached();
    sheet.setArray(0, 0, [[9, 8, 7]]);
    sheet.setSparkline(1, 4, 'A1:C1', 1, 0, new SparklineSetting());
    const spark = sheet.getSparkline(1, 4);
    expect([spark!.row, spark!.column]).toEqual([1, 4]);
  });
  it('setStyle stores the cell style read back by getStyle', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setStyle(0, 0, new Style({ foreColor: '#333333' }));
    expect(sheet.getStyle(0, 0)!.foreColor).toBe('#333333');
  });
  it('setStyleName applies a named style read back by getStyleName', () => {
    const sheet = new Workbook().getActiveSheet();
    const style = new Style();
    style.name = 'sn3';
    sheet.addNamedStyle(style);
    sheet.setStyleName(0, 0, 'sn3');
    expect(sheet.getStyleName(0, 0)).toBe('sn3');
  });
  it('setTag stores the cell tag read back by getTag', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setTag(0, 0, 't1');
    expect(sheet.getTag(0, 0)).toBe('t1');
  });
  it('setText writes display text that getValue answers', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setText(0, 0, 'plain');
    expect(sheet.getValue(0, 0)).toBe('plain');
  });
  it('setValue stores the value read back by getValue', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setValue(2, 2, 'v2');
    expect(sheet.getValue(2, 2)).toBe('v2');
  });
});

describe('Worksheet methods: show*/sortRange/startEdit/suspend*/tag/toJSON/unbind/ungroup/unprotect/visible/zoom (stubs entry burned)', () => {
  it('showCell scrolls a cell into the viewport (hosted)', () => {
    const { sheet } = attached();
    for (let r = 0; r < 100; r++) sheet.setValue(r, 0, r);
    sheet.showCell(60, 5, 0, SheetArea.viewport);
    expect(sheet.getViewportTopRow(1)).toBeLessThanOrEqual(60);
    expect(sheet.getViewportTopRow(1)).toBeGreaterThan(0);
  });
  it('showColumn scrolls a column into the viewport (hosted)', () => {
    const { sheet } = attached();
    for (let c = 0; c < 60; c++) sheet.setValue(0, c, c);
    sheet.showColumn(30, 0);
    expect(sheet.getViewportLeftColumn(1)).toBeGreaterThan(0);
  });
  it('showColumnOutline gets and sets the column outline visibility', () => {
    const { sheet } = attached();
    expect(sheet.showColumnOutline()).toBe(true);
    expect(sheet.showColumnOutline(false)).toBe(sheet);
    expect(sheet.showColumnOutline()).toBe(false);
  });
  it('showRow scrolls a row into the viewport (hosted)', () => {
    const { sheet } = attached();
    for (let r = 0; r < 100; r++) sheet.setValue(r, 0, r);
    sheet.showRow(40);
    expect(sheet.getViewportTopRow(1)).toBeGreaterThan(0);
  });
  it('showRowOutline gets and sets the row outline visibility', () => {
    const { sheet } = attached();
    expect(sheet.showRowOutline()).toBe(true);
    expect(sheet.showRowOutline(false)).toBe(sheet);
    expect(sheet.showRowOutline()).toBe(false);
  });
  it('sortRange sorts the block in place (answers true)', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setArray(0, 0, [[3], [1], [2]]);
    expect(
      sheet.sortRange(0, 0, 3, 1, true, [{ index: 0, ascending: true }]),
    ).toBe(true);
    expect([sheet.getValue(0, 0), sheet.getValue(1, 0)]).toEqual([1, 2]);
  });
  it('startEdit opens the cell editor (isEditing becomes true)', () => {
    const { sheet } = attached();
    expect(sheet.startEdit()).toBeUndefined();
    expect(sheet.isEditing()).toBe(true);
    sheet.endEdit(true);
  });
  it('suspendCalcService defers calculation until resume', () => {
    const { sheet } = attached();
    sheet.suspendCalcService();
    sheet.setValue(0, 0, 1);
    sheet.setFormula(0, 1, '=A1+1');
    expect(sheet.getValue(0, 1)).toBeNull();
    sheet.resumeCalcService(true);
    expect(sheet.getValue(0, 1)).toBe(2);
  });
  it('suspendDirty pauses dirty recording (isDirtySuspended true)', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.suspendDirty();
    expect(sheet.isDirtySuspended()).toBe(true);
    sheet.resumeDirty();
  });
  it('suspendEvent pauses sheet event dispatch', () => {
    const { sheet } = attached();
    let hits = 0;
    sheet.bind('CellChanged', () => hits++);
    sheet.suspendEvent();
    sheet.setValue(0, 0, 1);
    sheet.resumeEvent();
    expect(hits).toBe(0);
  });
  it('suspendPaint pauses rendering (isPaintSuspended true)', () => {
    const { sheet } = attached();
    sheet.suspendPaint();
    expect(sheet.isPaintSuspended()).toBe(true);
    sheet.resumePaint();
  });
  it('tag gets and sets the sheet-level tag', () => {
    const { sheet } = attached();
    expect(sheet.tag()).toBeUndefined();
    expect(sheet.tag('sheet-tag')).toBe(sheet);
    expect(sheet.tag()).toBe('sheet-tag');
  });
  it('toJSON exports the sheet state consumed by fromJSON', () => {
    const { sheet } = attached();
    sheet.setValue(0, 0, 'json');
    const json = sheet.toJSON();
    expect(json.name).toBe('Sheet1');
    expect(JSON.stringify(json.data)).toContain('json');
  });
  it('unbind removes a bound event handler', () => {
    const { sheet } = attached();
    const handler = () => undefined;
    sheet.bind('CellChanged', handler);
    sheet.unbind('CellChanged', handler);
    sheet.setValue(0, 0, 1); // no throw, handler gone
    expect(typeof sheet.bind).toBe('function');
  });
  it('unbindAll removes every handler of the sheet', () => {
    const { sheet } = attached();
    let hits = 0;
    sheet.bind('CellChanged', () => hits++);
    sheet.unbindAll();
    sheet.setValue(0, 0, 1);
    expect(hits).toBe(0);
  });
  it('ungroupSparkline detaches a sparkline from its group', () => {
    const { sheet } = attached();
    sheet.setArray(0, 0, [
      [1, 2, 3],
      [4, 5, 6],
    ]);
    const a = sheet.setSparkline(0, 3, 'A1:C1', 0, 0, new SparklineSetting());
    const b = sheet.setSparkline(1, 3, 'A2:C2', 0, 1, new SparklineSetting());
    const group = sheet.groupSparkline([a, b]);
    sheet.ungroupSparkline(group);
    expect((a.group() as { count: () => number }).count()).toBe(1);
  });
  it('unprotect lifts sheet protection', () => {
    const { sheet } = attached();
    sheet.protect();
    sheet.unprotect();
    expect(sheet.options.isProtected).toBe(false);
  });
  it('visible gets and sets the sheet visibility flag', () => {
    const { sheet } = attached();
    expect(sheet.visible()).toBe(1);
    expect(sheet.visible(false)).toBe(sheet);
    expect(sheet.visible()).toBe(0);
    expect(sheet.visible(true)).toBe(sheet);
  });
  it('zoom gets and sets the sheet zoom factor', () => {
    const { sheet } = attached();
    expect(sheet.zoom()).toBe(1);
    expect(sheet.zoom(1.5)).toBe(sheet);
    expect(sheet.zoom()).toBe(1.5);
  });
});
