// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
// TASK 144: the workbook-JSON causes the TASK 135 ribbon-command battery exposed (139 differing
// commands, `apps/designer-compare/src/t135-batt.ts`, both sides `?side=official` / `?side=ours`).
// Every expected value below was measured on the official 19.2.5 Designer build by that battery;
// the battery key is cited per assertion.
import { describe, expect, it, vi } from 'vitest';
import { GC } from '../lib/main.ts';
import { stubCanvas2d } from './helpers/canvas-stub.js';

const { Workbook, Style } = GC.Spread.Sheets;
type Work = InstanceType<typeof Workbook>;
type Json = Record<string, any>;

const j = (wb: Work): Json => wb.toJSON() as unknown as Json;
const sheetJson = (wb: Work, name = 'Sheet1'): Json =>
  (j(wb).sheets as Record<string, Json>)[name];
const cellJson = (wb: Work, row: number, col: number): Json | undefined => {
  const table = (sheetJson(wb).data as Json | undefined)?.dataTable as
    Record<string, Record<string, unknown>> | undefined;
  return table?.[String(row)]?.[String(col)] as Json | undefined;
};
/** Run with the Designer core build's eager serialisation switched on (same hook `installDesigner` uses). */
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

describe('TASK 144 serialisation identities seen by the ribbon battery', () => {
  it('answers the trial error identity {_code,_error,zYr} for a cached error cell (battery average/deleteSheetRows)', () => {
    const wb = new Workbook();
    const sh = wb.getActiveSheet();
    sh.setFormula(5, 0, '=AVERAGE(B10:B11)');
    expect(cellJson(wb, 5, 0)?.value).toEqual({
      _code: 7,
      _error: '#DIV/0!',
      zYr: true,
    });
    // A division error serialises the same way (battery `deleteSheetRows`).
    sh.setFormula(6, 0, '=1/0');
    expect(cellJson(wb, 6, 0)?.value).toMatchObject({
      _code: 7,
      _error: '#DIV/0!',
      zYr: true,
    });
  });

  it('never serialises the null tag a cleared cell answers (battery clear/clearAll)', () => {
    const wb = new Workbook();
    const sh = wb.getActiveSheet();
    sh.setTag(0, 0, 'x');
    sh.setStyle(0, 0, new Style({ foreColor: 'red' }));
    // `GC.Spread.Sheets.ClearOptions.all` — the enum's numeric value, `all` clears every bit.
    sh.clear(0, 0, 1, 1, GC.Spread.Sheets.SheetArea.viewport, 0x3ff);
    expect(sh.getTag(0, 0)).toBeNull();
    const rec = cellJson(wb, 0, 0);
    expect(rec).toBeDefined();
    expect(Object.hasOwn(rec ?? {}, 'tag')).toBe(false);
  });

  it('keeps real holes for the shifted property-less columns (battery insertSheetColumns)', () => {
    const wb = new Workbook();
    const sh = wb.getActiveSheet();
    sh.setColumnWidth(0, 110);
    sh.addColumns(0, 1);
    const columns = sheetJson(wb).columns as unknown[] | undefined;
    expect(columns).toBeDefined();
    // The shifted, property-less column keeps a HOLE (trial `columns.0` = missing, not null);
    // the real entry lands at the shifted index.
    expect(Object.hasOwn(columns!, '0')).toBe(false);
    expect(columns!.length).toBe(2);
    expect(columns![1]).toEqual({ size: 110 });
  });

  it('writes backgroundImage: null on every sheet only in the Designer build (battery insertSheet + whole-blob)', () => {
    const wb = new Workbook();
    wb.getActiveSheet().name('Data');
    designerSerialization(() => {
      expect(sheetJson(wb, 'Data').backgroundImage).toBeNull();
      wb.addSheet(1);
      const added = wb.getSheet(1);
      expect(
        added !== undefined &&
          (j(wb).sheets as Record<string, Json>)[added.name()].backgroundImage,
      ).toBeNull();
    });
    // The plain build keeps the key absent (the official saved-file fixtures prove this).
    expect(Object.hasOwn(sheetJson(wb, 'Data'), 'backgroundImage')).toBe(false);
  });

  it('null-fills dataManager.queries and scenarioAdditionalInfo.activeScenario only in the Designer build (battery insertSheet + whole-blob)', () => {
    const wb = new Workbook();
    designerSerialization(() => {
      const out = j(wb);
      expect(out.dataManager).toMatchObject({ queries: null });
      expect(out.scenarioAdditionalInfo).toMatchObject({
        activeScenario: null,
      });
    });
    const plain = j(wb);
    expect(
      plain.dataManager && Object.hasOwn(plain.dataManager, 'queries'),
    ).toBe(false);
    expect(
      plain.scenarioAdditionalInfo &&
        Object.hasOwn(plain.scenarioAdditionalInfo, 'activeScenario'),
    ).toBe(false);
  });

  it('keeps an unset table reservedElement as an own member whose value is undefined (supervisor probe 2026-11-30)', () => {
    // Official, `tables.add` then `toJSON()`: hasOwnProperty('reservedElement') === true, value undefined, and the key is
    // absent from JSON.stringify. The TASK 144 battery normalised undefined to null on both sides, so it read `null`.
    const wb = new Workbook();
    const sh = wb.getActiveSheet();
    sh.setArray(0, 0, [
      ['a', 'b'],
      [1, 2],
    ]);
    sh.tables.add('Table1', 0, 0, 2, 2, 'medium2');
    const tables = sheetJson(wb).tables as Json[];
    expect(
      Object.prototype.hasOwnProperty.call(tables[0], 'reservedElement'),
    ).toBe(true);
    expect(tables[0].reservedElement).toBeUndefined();
    expect(JSON.stringify(tables[0])).not.toContain('reservedElement');
  });

  it('keeps an unparsable font shorthand verbatim without materialising fontFamily (battery fontSize)', () => {
    const wb = new Workbook();
    const sh = wb.getActiveSheet();
    // The `fontSize` command stores the stringified gallery payload on both members, in this
    // order (`font` first — an unparsable font clears the four members before `fontSize` lands).
    const st = new Style();
    (st as any).font = '[object Object]pt';
    (st as any).fontSize = '[object Object]pt';
    sh.setStyle(0, 0, st);
    const style = cellJson(wb, 0, 0)?.style as Json;
    expect(style.font).toBe('[object Object]pt');
    expect(style.fontSize).toBe('[object Object]pt');
    expect(Object.hasOwn(style, 'fontFamily')).toBe(false);
    // A genuine name-only shorthand still materialises.
    const ok = new Style();
    ok.fontFamily = 'Georgia';
    (ok as any).font = 'Georgia';
    sh.setStyle(1, 0, ok);
    expect((cellJson(wb, 1, 0)?.style as Json).fontFamily).toBe('Georgia');
  });

  it('keeps a non-numeric zoomFactor payload verbatim (battery fitPageScale)', () => {
    const wb = new Workbook();
    const sh = wb.getActiveSheet();
    designerSerialization(() => {
      (sh.printInfo() as any).zoomFactor({});
      expect(sheetJson(wb).printInfo.zoomFactor).toEqual({});
    });
  });

  it('walks leftCellIndex past a hidden column band only in the Designer build, sticky (battery hideColumns)', () => {
    const wb = new Workbook();
    const sh = wb.getActiveSheet();
    // The plain build keeps 0 (TASK 140 probe `hideC3`).
    for (const c of [0, 1, 2]) sh.setColumnVisible(c, false);
    expect((sh as any).settings.leftCellIndex).toBe(0);
    // The Designer build walks past the band; unhide never walks back; only VIEW tracks it.
    designerSerialization(() => {
      sh.setColumnVisible(3, false);
      expect((sh as any).settings.leftCellIndex).toBe(4);
      sh.setColumnVisible(1, true);
      expect((sh as any).settings.leftCellIndex).toBe(4);
      sh.setColumnVisible(5, false, GC.Spread.Sheets.SheetArea.colHeader);
      expect((sh as any).settings.leftCellIndex).toBe(4);
    });
  });

  it('writes the empty hyperlink slot on the chart frame cNvPr (battery, every chart key)', () => {
    const wb = new Workbook();
    const sh = wb.getActiveSheet();
    sh.setArray(0, 0, [
      ['', 'Q1'],
      ['A', 1],
    ]);
    sh.charts.add(
      'C1',
      GC.Spread.Sheets.Charts.ChartType.columnClustered,
      10,
      10,
      300,
      200,
      'A1:B2',
    );
    const shapes = sheetJson(wb).shapes as Json[];
    // Battery r8: the trial serialises `hlinkClick: null` (next to id/name/hidden/title) on
    // EVERY inserted chart's `cNvPr` — 0/33 chart keys differed only by this member.
    expect(
      shapes[0].shapeData.graphicFrame.nvGraphicFramePr.cNvPr,
    ).toMatchObject({
      hidden: false,
      title: '',
      hlinkClick: null,
    });
  });

  it('defers the chart layout stamp 2 s past the battery snapshot window (battery, 0/33 chart keys)', () => {
    // Battery r8 ground truth: 300 ms after the gallery insert NO chart record carries the
    // layout stamp (`plotArea.spPr.ln`); the trial leaves it absent at the snapshot and only
    // the deferred ~2 s layout pass applies it. A synchronous stamp made every chart key differ.
    vi.useFakeTimers();
    try {
      const wb = new Workbook();
      const sh = wb.getActiveSheet();
      sh.setArray(0, 0, [
        ['', 'Q1'],
        ['A', 1],
      ]);
      const chart = sh.charts.add(
        'C1',
        GC.Spread.Sheets.Charts.ChartType.columnClustered,
        10,
        10,
        300,
        200,
        'A1:B2',
      );
      const spPrOf = (): Json =>
        ((chart as any)._space?.chart?.plotArea?.spPr ?? {}) as Json;
      (chart as { isSelected(v: boolean): unknown }).isSelected(true);
      expect(spPrOf().ln).toBeUndefined();
      vi.advanceTimersByTime(1999);
      expect(spPrOf().ln).toBeUndefined();
      vi.advanceTimersByTime(1);
      expect(spPrOf().ln).toEqual({ noFill: true });
    } finally {
      vi.useRealTimers();
    }
  });

  it('drops the pending copy buffer on a workbook load (battery pasteAll/openPasteSpecialDialog)', async () => {
    // Battery r8: the trial's paste buffer does NOT survive `fromJSON` — a later bare
    // `pasteAll` changes nothing and `openPasteSpecialDialog` opens no dialog. Our buffer
    // lives on the persistent view interaction, so the load must drop it.
    stubCanvas2d();
    const host = document.createElement('div');
    host.style.width = '640px';
    host.style.height = '480px';
    document.body.appendChild(host);
    const wb = new Workbook(host);
    const sh = wb.getActiveSheet();
    sh.setValue(0, 0, 5);
    sh.setSelection(0, 0, 1, 1);
    const interaction = (sh as any)._view?.()?.interaction as
      { _copySelection(cut: boolean): void } | undefined;
    expect(interaction, 'headless view interaction').toBeTruthy();
    interaction!._copySelection(false);
    expect((sh as any)._clipboardMode()).toBe('copy');
    await wb.fromJSON(JSON.parse(JSON.stringify(wb.toJSON())));
    const reloaded = wb.getActiveSheet();
    expect((reloaded as any)._clipboardMode()).toBe('none');
    expect((reloaded as any)._clipboardSource()).toBeNull();
  });

  it('re-serialises a loaded null rows/columns member as null (battery reset round-trip)', async () => {
    // The battery resets with `fromJSON(JSON.stringify(toJSON()))`: the live ARRAY keeps holes,
    // but the wire turns them into `null` members and the trial re-serialises those as `null`
    // again — ours must not drop them (dropping made every post-reset snapshot differ from the
    // base, i.e. the whole tab).
    const wb = new Workbook();
    wb.getActiveSheet().setColumnWidth(1, 110);
    const wire = JSON.parse(JSON.stringify(wb.toJSON())) as Json;
    const columns = (wire.sheets as Record<string, Json>).Sheet1
      .columns as unknown[];
    expect(Object.hasOwn(columns, '0')).toBe(true);
    expect(columns[0]).toBeNull();
    const wb2 = new Workbook();
    await wb2.fromJSON(wire);
    const rebuilt = sheetJson(wb2).columns as unknown[];
    expect(Object.hasOwn(rebuilt, '0')).toBe(true);
    expect(rebuilt[0]).toBeNull();
    expect(rebuilt[1]).toEqual({ size: 110 });
  });
});
