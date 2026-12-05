// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 109 (charts as a user): the big Insert ▸ Charts button is a PLAIN 50x80 button
 * (trial class `gc-designer-ribbon-button`, no caret — measured 2026-11-24 on
 * `?side=official`) whose command opens the trial's `Insert Chart` dialog (658x568, the
 * 13-category list, per-category tiles, caption, two live preview boxes, OK/Cancel).
 * The dialog pre-creates the default chart through the public `charts.add` API (the
 * trial anchor) and OK re-shapes it; Cancel removes it again. The Change Chart Type and
 * Move Chart dialogs keep their trial structure (core task109-charts test covers the
 * move). Earlier rounds of this task guessed a 37-tile gallery menu; the trial
 * measurement above replaces that.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { applyBuiltin } from '../lib/commands/actions.ts';
import { CHART_TYPE_TILES } from '../lib/dialogs/ChartTypeDialogs.tsx';

function makeDesigner(): {
  d: any;
  sheet: any;
  opened: { template: string; data: any; ok: any; cancel: any }[];
} {
  const workbook = new GC.Spread.Sheets.Workbook();
  const sheet = workbook.getActiveSheet();
  const rows = [
    ['Region', 'Q1', 'Q2', 'Q3', 'Q4', 'Total'],
    ['North', 120, 135, 150, 165, 570],
    ['South', 90, 105, 95, 125, 415],
    ['East', 75, 80, 90, 100, 345],
    ['West', 110, 115, 105, 130, 460],
  ];
  rows.forEach((row, r) =>
    row.forEach((value, c) => sheet.setValue(r, c, value)),
  );
  sheet.setSelection(0, 0, 5, 6);
  const opened: { template: string; data: any; ok: any; cancel: any }[] = [];
  const d: any = {
    gc: GC,
    spreadsheet: workbook,
    getWorkbook: () => workbook,
    invalidate: () => undefined,
    showDialog: (template: string, data: any, ok: any, cancel: any) =>
      opened.push({ template, data, ok, cancel }),
    showMessageBox: () => undefined,
    executeCommand: () => undefined,
  };
  return { d, sheet, opened };
}

describe('TASK 109 insertChart dialog', () => {
  it('the command opens the Insert Chart dialog (no NotImplemented, no gallery menu)', () => {
    const { d, sheet, opened } = makeDesigner();
    applyBuiltin(d as never, 'insertChart', {});
    expect(opened).toHaveLength(1);
    expect(opened[0].template).toBe('insertChartDialogTemplate');
    expect(opened[0].data.category).toBe('Column');
    expect(opened[0].data.tile).toBe(0);
    /* The prefilled Combo editor rows carry the REAL series the core builds from the
     * selection (qualified refs, like the change-type dialog). */
    expect(opened[0].data.series.length).toBeGreaterThan(1);
    expect(String(opened[0].data.series[0].name)).toContain('Sheet1!');
    /* TASK 144 (battery `insertChart`: `shapes` official=(missing)): the trial inserts
     * NOTHING while the dialog is open — the chart appears on OK only (the dialog's series
     * preview comes from a throw-away chart space, added + removed synchronously). */
    expect(sheet.charts.all().length).toBe(0);
  });

  it('OK with a category/tile re-shapes the chart to that type at the trial anchor', () => {
    const { d, sheet, opened } = makeDesigner();
    applyBuiltin(d as never, 'insertChart', {});
    opened[0].ok({ category: 'Line', tile: 1 });
    const chart = sheet.charts.all()[0];
    expect(chart).toBeTruthy();
    /* Trial anchor rule (re-measured on the trial 2026-11-24 through the public API):
     * x = selection right + 20 with the trial's own widths — for this plain 6x62 px sheet
     * that is 6*62+20 = 392 (the compare app's A/F widths 110/90 give the 468 of the e2e spec). */
    expect({
      x: chart.x(),
      y: chart.y(),
      width: chart.width(),
      height: chart.height(),
    }).toEqual({ x: 392, y: 20, width: 480, height: 300 });
    expect(chart.chartType()).toBe(
      GC.Spread.Sheets.Charts.ChartType.lineStacked,
    );
    const refs = chart.series().get() as any[];
    /* Series references keep the trial's qualified form (core charts-family tests). */
    expect(refs[0].name).toBe('Sheet1!$A$2');
    expect(refs[0].yValues).toContain('$B$2');
    expect(CHART_TYPE_TILES.Line[1].typeName).toBe('lineStacked');
  });

  it('OK with a Combo preset splits the plot groups; an open dialog inserts nothing', () => {
    const { d, sheet, opened } = makeDesigner();
    applyBuiltin(d as never, 'insertChart', {});
    opened[0].ok({
      category: 'Combo',
      tile: 0,
      comboBase: { first: 'columnClustered', second: 'line', axisGroup: 0 },
    });
    const chart = sheet.charts.all()[0];
    const series = chart.series().get() as any[];
    /* Trial (measured 2026-11-24 by inserting through the trial dialog itself with the
     * same A1:F5 data): combo charts report the `combo` placeholder 0 through the getter,
     * and the series view reports 12,12,9,9 (the line group without markers = `line`). */
    expect(chart.chartType()).toBe(0);
    expect(series.map((item) => Number(item.chartType))).toEqual([
      12, 12, 9, 9,
    ]);
    expect(series.map((item) => Number(item.axisGroup))).toEqual([0, 0, 0, 0]);
    const groups = (chart as any)._space.chart.plotArea.chartGroups;
    expect(groups.length).toBe(2);
    expect(groups[0].ser.length).toBe(2);
    expect(groups[1].ser.length).toBe(2);

    /* TASK 144 (battery `insertChart`): no chart is pre-created, so leaving the dialog
     * open (no OK) inserts nothing — the shape the trial shows while the dialog is up. */
    const second = makeDesigner();
    applyBuiltin(second.d as never, 'insertChart', {});
    expect(second.opened[0].template).toBe('insertChartDialogTemplate');
    expect(second.sheet.charts.all().length).toBe(0);
  });
});

describe('TASK 109 chart gallery items', () => {
  it('gallery tiles still insert the chart with the trial anchor (one row below the top, 20 px right, 480x300)', () => {
    const { d, sheet } = makeDesigner();
    applyBuiltin(d as never, 'clusteredColumnChart', {});
    const chart = sheet.charts.all()[0];
    expect(chart).toBeTruthy();
    expect({
      x: chart.x(),
      y: chart.y(),
      width: chart.width(),
      height: chart.height(),
    }).toEqual({ x: 392, y: 20, width: 480, height: 300 });
    expect(chart.chartType()).toBe(
      GC.Spread.Sheets.Charts.ChartType.columnClustered,
    );
    const refs = chart.series().get() as any[];
    expect(refs[0].name).toBe('Sheet1!$A$2');
    expect(refs[0].yValues).toContain('$B$2');
  });
});
