// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 144: the ribbon-command causes the TASK 135 battery exposed on the Designer side
 * (`apps/designer-compare/src/t135-batt.ts`, both sides `?side=official` / `?side=ours`).
 * Every expectation was measured on the official 19.2.5 Designer; the battery key is cited
 * per assertion. Core-side causes (error identity, array holes, backgroundImage, tables,
 * clipboard-on-load) are covered by `packages/spread-sheets/test/task144-battery.test.ts`.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { applyBuiltin } from '../lib/commands/actions.ts';
import {
  executeDesignerBuiltin,
  executeDesignerSpecial,
} from '../lib/designer-commands.ts';
import { cellTypeSettingTemplates } from '../lib/dialogs/extra-templates.ts';
import { showSparklineDialog } from '../lib/designer-shapes.ts';
import { SPARK_DIALOG_SPECS } from '../lib/sparkline-dialog-specs.ts';
import { clearTableStyleOfSelection } from '../lib/designer-custom-styles.ts';
import { showInsertChartDialog } from '../lib/commands/insert.ts';

const S = GC.Spread.Sheets as any;
type Json = Record<string, any>;

function makeDesigner(): any {
  const workbook = new S.Workbook();
  const sheet = workbook.getActiveSheet();
  sheet.name('Data');
  sheet.setArray(0, 0, [
    ['Region', 'Q1', 'Q2'],
    ['North', 120, 135],
    ['South', 90, 105],
    ['East', 75, 80],
    ['West', 110, 115],
  ]);
  sheet.setColumnWidth(0, 110);
  sheet.setActiveCell(0, 0);
  sheet.setSelection(0, 0, 5, 3, S.SheetArea.user);
  // jsdom has no canvas 2D: deterministic text measuring for the auto-fit paths.
  (sheet as any).measureContext = () =>
    ({
      font: '',
      measureText: (text: string) => ({ width: String(text).length * 6 }),
    }) as unknown as CanvasRenderingContext2D;
  const dialogs: { template: string; data: Json }[] = [];
  const d = {
    gc: GC,
    spreadsheet: workbook,
    getWorkbook: () => workbook,
    invalidate: () => undefined,
    resources: {},
    showDialog: (template: string, data: Json) => {
      dialogs.push({ template, data });
    },
    armDrawTool: (tool: Json) => {
      d.drawTool = tool;
    },
    syncPageLayoutDefaults: () => undefined,
    drawTool: null as Json | null,
    _fitScaleDirty: false,
    dialogs,
  };
  return d;
}

const wbJson = (d: any): Json => d.getWorkbook().toJSON() as Json;
const sheetJson = (d: any): Json =>
  (wbJson(d).sheets as Record<string, Json>).Data;
const cellStyle = (d: any, r: number, c: number): Json | undefined =>
  (sheetJson(d).data?.dataTable?.[String(r)]?.[String(c)] as Json | undefined)
    ?.style;

describe('TASK 144 designer ribbon causes (battery keys)', () => {
  let d: any;
  beforeEach(() => {
    d = makeDesigner();
  });

  it('stores a non-string backColor/foreColor payload stringified (battery backColor/foreColor)', () => {
    // The gallery hands the command a `{}` payload; the trial writes it through its
    // CSS-colour channel, so the style member lands as the STRING.
    applyBuiltin(d, 'backColor', { value: {} });
    applyBuiltin(d, 'foreColor', { value: {} });
    const style = cellStyle(d, 0, 0)!;
    expect(style.backColor).toBe('[object Object]');
    expect(style.foreColor).toBe('[object Object]');
  });

  it('writes wrapText verbatim and materialises the wrapped rows auto height (battery wrapText)', () => {
    applyBuiltin(d, 'wrapText', { value: {} });
    const style = cellStyle(d, 0, 0)!;
    // `{}` serialises as `{}` (the trial keeps the payload, not a Boolean coercion).
    expect(style.wordWrap).toEqual({});
    // The trial materialises every selected row (battery `rows: [{size:21},…]`).
    const rows = sheetJson(d).rows as unknown[];
    expect(rows.length).toBe(5);
    for (let i = 0; i < 5; i++)
      expect(Number((rows[i] as Json).size)).toBeGreaterThan(0);
  });

  it('steps decimals like the trial on the battery payload (battery increaseDecimal/decreaseDecimal)', () => {
    // INCREASE with the `{}` payload does NOT touch the cells (battery run r8: same).
    applyBuiltin(d, 'increaseDecimal', { value: {} });
    expect(cellStyle(d, 0, 0)).toBeUndefined();
    // DECREASE is different: the official writes the EMPTY format across the WHOLE selection
    // (battery r8 keys `decreaseDecimal:wb.sheets.Data.data.dataTable.<r>.<c>.style`,
    // official = {fontForColumnWidth:null,formatter:"",name:null} — the serializer's filler
    // members are own keys with no value, which the battery's normaliser turns into null).
    applyBuiltin(d, 'decreaseDecimal', { value: {} });
    for (let r = 0; r < 5; r++)
      for (let c = 0; c < 3; c++) {
        const style = cellStyle(d, r, c);
        expect(style, `cell ${r},${c}`).toBeDefined();
        expect(style!.formatter).toBe('');
        expect(Object.hasOwn(style!, 'name')).toBe(true);
        expect(style!.name).toBeUndefined();
        expect(Object.hasOwn(style!, 'fontForColumnWidth')).toBe(true);
        expect(style!.fontForColumnWidth).toBeUndefined();
      }
  });

  it('formats as table without a style name writes NO style member (battery formatTableListContent)', () => {
    applyBuiltin(d, 'formatTableListContent', { value: {} });
    const tables = sheetJson(d).tables as Json[];
    expect(tables.length).toBe(1);
    expect('style' in tables[0]).toBe(false);
    // Supervisor probe 2026-11-30 (official, this command): `reservedElement` is an own member whose value is undefined
    // (the TASK 144 battery had normalised it to null).
    expect('reservedElement' in tables[0]).toBe(true);
    expect(tables[0].reservedElement).toBeUndefined();
    expect(tables[0].showResizeHandle).toBe(true);
  });

  it('Clear from the Format-as-Table gallery CREATES a table outside one (battery clearTableStyle)', () => {
    clearTableStyleOfSelection(d);
    const tables = sheetJson(d).tables as Json[];
    expect(tables.length).toBe(1);
    // Created over the SELECTION exactly (no current-region growth), default medium2.
    // (The table JSON carries the range FLAT as row/col/rowCount/colCount members.)
    expect(tables[0]).toMatchObject({
      row: 0,
      col: 0,
      rowCount: 5,
      colCount: 3,
    });
    expect(tables[0].style).toBe('medium2');
    expect(tables[0].showResizeHandle).toBe(true);
  });

  it('Unhide Rows/Cols records visible:true for EVERY selected row/column (battery unHideRows/unHideColumns)', () => {
    applyBuiltin(d, 'unHideRows');
    const rows = sheetJson(d).rows as unknown[];
    expect(rows.length).toBe(5);
    for (let i = 0; i < 5; i++) expect(rows[i]).toEqual({ visible: true });
    applyBuiltin(d, 'unHideColumns');
    const columns = sheetJson(d).columns as unknown[];
    // Column 0 carries the contract width; columns 1..2 get the visible record.
    expect(columns[0]).toEqual({ size: 110, visible: true });
    expect(columns[1]).toEqual({ visible: true });
    expect(columns[2]).toEqual({ visible: true });
  });

  it('keeps a non-numeric fitPageScale payload verbatim and marks the combo dirty (battery fitPageScale)', () => {
    applyBuiltin(d, 'fitPageScale', { propertyName: 'zoomFactor', value: {} });
    expect(sheetJson(d).printInfo.zoomFactor).toEqual({});
    expect(d._fitScaleDirty).toBe(true);
  });

  it('insertChart opens the dialog and inserts NOTHING while it is open (battery insertChart)', () => {
    showInsertChartDialog(d);
    expect(d.dialogs.length).toBe(1);
    expect(d.dialogs[0].template).toBe('insertChartDialogTemplate');
    expect(sheetJson(d).shapes).toBeUndefined();
  });

  it('titles each formula-sparkline dialog by type like the trial (battery sparkline* titles)', () => {
    const expectations: [string, string][] = [
      ['HBARSPARKLINE', 'HbarSparkline Setting'],
      ['VBARSPARKLINE', 'VbarSparkline Setting'],
      ['MONTHSPARKLINE', 'MonthSparkline Dialog'],
      ['YEARSPARKLINE', 'YearSparkline Dialog'],
      ['BULLETSPARKLINE', 'BulletSparkline Setting'],
      ['GAUGEKPISPARKLINE', 'GaugeKPISparkline Setting'],
      ['PROGRESSSPARKLINE', 'ProgressSparkline Setting'],
      ['RANGEBLOCKSPARKLINE', 'RangeBlockSparkline Dialog'],
      ['VARISPARKLINE', 'VariSparkline Setting'],
      ['LOLLIPOPVARISPARKLINE', 'Lollipop Variance Sparkline Setting'],
      ['IMAGE', 'ImageSparkline Setting'],
    ];
    for (const [fn, title] of expectations) {
      expect(SPARK_DIALOG_SPECS[fn]?.title, `spec ${fn}`).toBe(title);
      d.dialogs.length = 0;
      showSparklineDialog(d, fn);
      expect(d.dialogs.length, `dialog ${fn}`).toBe(1);
      expect(d.dialogs[0].data.dialogTitle, `title ${fn}`).toBe(title);
    }
  });

  it('opens the CellTypes setting dialog on the battery execute shape (battery 11 *CellType keys)', () => {
    // Battery r8: `getCommand(name).execute(designer, name, {}, undefined)` reaches the
    // router as (propertyName=name, value={}) — the official opens the type's SETTING
    // dialog for EVERY one of the 11 dedicated gallery types on this shape (and changes
    // no data — the type lands only on OK). The old `value === undefined` gate skipped
    // the dialog exactly here.
    const applied: string[] = [];
    d.executeSpecial = (name: string, value: unknown, propertyName?: string) =>
      executeDesignerSpecial(d, name, value, propertyName);
    d.applySelectionCellType = (name: string) => {
      applied.push(name);
    };
    for (const name of [
      'ribbonButtonButtonCellType',
      'checkboxCellType',
      'comboBoxCellType',
      'fileUploadCellType',
      'hyperlinkCellType',
      'rangeTemplateCellType',
      'dataObjectCellType',
      'diagonalCellType',
      'checkboxListCellType',
      'radioListCellType',
      'buttonListCellType',
    ]) {
      executeDesignerBuiltin(d, name, name, {});
      expect(applied, name).toEqual([name]);
      applied.length = 0;
    }
  });

  it('carries the 11 CellTypes setting templates with the transcribed dialog titles (battery *CellType.postOverlays.titles)', () => {
    // Titles transcribed from the running official UI (clean-room), pinned for the battery's
    // overlay-title comparison.
    const titles = new Map(
      cellTypeSettingTemplates.map((t) => [t.templateName, t.title]),
    );
    for (const [template, title] of [
      ['buttonCellTypeDialogTemplate', 'Button CellType'],
      ['buttonListCellTypeDialogTemplate', 'ButtonList CellType'],
      ['checkboxCellTypeDialogTemplate', 'CheckBox CellType'],
      ['checkboxListCellTypeDialogTemplate', 'Checkbox List CellType'],
      ['comboBoxCellTypeDialogTemplate', 'ComboBox CellType'],
      ['dataObjectCellTypeDialogTemplate', 'DataObject CellType'],
      ['diagonalCellTypeDialogTemplate', 'Diagonal CellType'],
      ['fileUploadCellTypeDialogTemplate', 'File Upload'],
      ['hyperlinkCellTypeDialogTemplate', 'HyperLink CellType'],
      ['radioListCellTypeDialogTemplate', 'Radio List CellType'],
      ['rangeTemplateCellTypeDialogTemplate', 'Range Template'],
    ])
      expect(titles.get(template), template).toBe(title);
  });

  it('leaves the workbook untouched on a bare insertFormControlShape execute (battery insertFormControlShape)', () => {
    // Battery r8: the OFFICIAL trial cannot run this command in the paired app — its execute
    // leaves the workbook in a state where `toJSON()` throws `Cannot read properties of
    // undefined (reading 'styleSupportInfo')` (the Form Controls sub-package is not loaded
    // there). We do not replicate a crash: our bare execute is a documented data no-op
    // (the gallery itself drives the add-in path), so the sheet JSON stays EXACTLY the base.
    const before = JSON.stringify(wbJson(d));
    d.executeSpecial = (name: string, value: unknown, propertyName?: string) =>
      executeDesignerSpecial(d, name, value, propertyName);
    executeDesignerBuiltin(
      d,
      'insertFormControlShape',
      'insertFormControlShape',
      {},
    );
    expect(JSON.stringify(wbJson(d))).toBe(before);
    expect(d.dialogs.length).toBe(0);
  });
});
