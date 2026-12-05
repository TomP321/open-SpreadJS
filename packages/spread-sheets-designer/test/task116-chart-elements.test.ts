// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 116 (charts/pivot/sparklines as an Italian Windows user, both sides of
 * apps/designer-compare). Two trial measurements drove this file:
 *
 * 1. The class list of every `gc-designer-ribbon-list` on the eight tabs plus the
 *    Chart Design tab (`?side=official`): only `pasteAll`, `insertTable`,
 *    `insertPivotTable`, `editingAutoSum`/`formulaAutoSum`, `dataValidation`,
 *    `templateDesignMode` and `focusCell` carry `gc-designer-ribbon-list-split`.
 *    Every other large dropdown (`sparklineGallery`, `addChartElement`, `quickLayout`,
 *    `changeColors`, `chartStyle`, `insertPicture`, `insertShape`,
 *    `insertFormControlShape`, `margins`, `orientation`, `paperSize`, `printArea`,
 *    `breaks`, the seven formula-category buttons, `moreFunctions`,
 *    `calculationOptionsPanel`, `whatIfAnalysis`, `viewportFreezePanes`) is a plain
 *    `gc-designer-ribbon-list-large`, i.e. a click on the control body opens its menu.
 *    (Our old markup added `list-split` to all of them.)
 * 2. `apps/designer-compare/src/t116-chartmenus.ts` inserts every chart type the seven
 *    Insert galleries offer and reads the "Add Chart Element" flyout from the DOM: the
 *    row list AND the Data Labels positions depend on the chart type, the secondary-axis
 *    rows only show for a chart that has a secondary axis, and the full-family row order
 *    is Axes, Axis Titles, Chart Title, Error Bars, GridLines, Data Labels, Legend,
 *    Trendline (Error Bars comes before GridLines — our old order came from a TASK 74
 *    probe and put it last but one).
 */
import { describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import {
  chartElementDataLabelItems,
  chartElementMenuRows,
  chartHasSecondaryAxis,
  CHART_ELEMENT_ROWS,
  chartDesignGroups,
} from '../lib/contextual-ribbon.ts';
import { pruneAddChartElementMenu } from '../lib/ribbon/menus.tsx';
import { isTrialLargeSplit } from '../lib/ribbon/controls.tsx';

const CT = GC.Spread.Sheets.Charts.ChartType as unknown as Record<
  string,
  number
>;

/** The trial's flyout rows per chart type, as read from the DOM (row order included). */
const TRIAL_ROWS: Record<string, string[]> = {
  columnClustered: [
    'axes',
    'axisTitles',
    'chartTitle',
    'errorBars',
    'gridLines',
    'dataLabels',
    'legend',
    'trendline',
  ],
  barClustered: [
    'axes',
    'axisTitles',
    'chartTitle',
    'errorBars',
    'gridLines',
    'dataLabels',
    'legend',
    'trendline',
  ],
  line: [
    'axes',
    'axisTitles',
    'chartTitle',
    'errorBars',
    'gridLines',
    'dataLabels',
    'legend',
    'trendline',
  ],
  lineMarkers: [
    'axes',
    'axisTitles',
    'chartTitle',
    'errorBars',
    'gridLines',
    'dataLabels',
    'legend',
    'trendline',
  ],
  area: [
    'axes',
    'axisTitles',
    'chartTitle',
    'errorBars',
    'gridLines',
    'dataLabels',
    'legend',
    'trendline',
  ],
  xyScatter: [
    'axes',
    'axisTitles',
    'chartTitle',
    'errorBars',
    'gridLines',
    'dataLabels',
    'legend',
    'trendline',
  ],
  bubble: [
    'axes',
    'axisTitles',
    'chartTitle',
    'errorBars',
    'gridLines',
    'dataLabels',
    'legend',
    'trendline',
  ],
  combo: [
    'axes',
    'axisTitles',
    'chartTitle',
    'errorBars',
    'gridLines',
    'dataLabels',
    'legend',
    'trendline',
  ],
  radar: ['axes', 'chartTitle', 'gridLines', 'dataLabels', 'legend'],
  radarMarkers: ['axes', 'chartTitle', 'gridLines', 'dataLabels', 'legend'],
  waterfall: [
    'axes',
    'axisTitles',
    'chartTitle',
    'gridLines',
    'dataLabels',
    'legend',
  ],
  funnel: [
    'axes',
    'axisTitles',
    'chartTitle',
    'gridLines',
    'dataLabels',
    'legend',
  ],
  pie: ['chartTitle', 'dataLabels', 'legend'],
  doughnut: ['chartTitle', 'dataLabels', 'legend'],
  treemap: ['chartTitle', 'dataLabels', 'legend'],
  sunburst: ['chartTitle', 'dataLabels', 'legend'],
};

/** The trial's Data Labels submenu (the measured item names, without `None`/`More`). */
const TRIAL_LABELS: Record<string, string[]> = {
  columnClustered: ['Center', 'InsideBase', 'InsideEnd', 'OutsideEnd'],
  barClustered: ['Center', 'InsideBase', 'InsideEnd', 'OutsideEnd'],
  waterfall: ['Center', 'InsideBase', 'InsideEnd', 'OutsideEnd'],
  line: ['Center', 'Left', 'Right', 'Above', 'Below'],
  lineMarkers: ['Center', 'Left', 'Right', 'Above', 'Below'],
  xyScatter: ['Center', 'Left', 'Right', 'Above', 'Below'],
  bubble: ['Center', 'Left', 'Right', 'Above', 'Below'],
  combo: ['Center', 'InsideEnd', 'OutsideEnd'],
  area: ['Show'],
  radar: ['Show'],
  doughnut: ['Show'],
  treemap: ['Show'],
  sunburst: ['Center'],
  pie: ['Center', 'InsideEnd', 'OutsideEnd', 'BestFit'],
};

function makeDesigner(): { d: any; sheet: any } {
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
  return {
    d: {
      gc: GC,
      spreadsheet: workbook,
      getWorkbook: () => workbook,
      invalidate: () => undefined,
    },
    sheet,
  };
}

/** Adds a chart through the public API and selects it (the ribbon state the tabs need). */
function selectChart(
  sheet: any,
  typeName: string,
  options: { secondary?: boolean } = {},
): any {
  const chart = sheet.charts.add(
    `Chart ${sheet.charts.all().length + 1}`,
    CT[typeName],
    400,
    20,
    480,
    300,
    'A1:F5',
  );
  if (options.secondary) {
    /* The trial core ignores an `axisGroup` written through `series().set`, so the
     * secondary-axis state is injected through the same public read the designer uses. */
    chart.series = () => ({ get: () => [{ axisGroup: 1 }] }) as never;
  }
  sheet.charts.all().forEach((item: any) => item.isSelected(item === chart));
  return chart;
}

const addChartElementNode = (): any => {
  const layouts = chartDesignGroups[0] as any;
  const inner = (layouts.commandGroup.children as any[])[0];
  return (inner.children as any[])[0];
};

const nameOf = (item: unknown): string =>
  typeof item === 'string'
    ? item
    : String((item as { command?: string })?.command ?? '');
const isSeparator = (item: unknown): boolean =>
  typeof item === 'object' &&
  !!item &&
  (item as { type?: string }).type === 'separator';
const rowNames = (node: any): string[] =>
  (node.children ?? [])
    .filter((item: unknown) => !isSeparator(item))
    .map(nameOf);
const itemNames = (node: any, row: string): string[] => {
  const group = (node.children ?? []).find(
    (item: unknown) => nameOf(item) === row,
  );
  return ((group as { children?: unknown[] })?.children ?? [])
    .filter((item: unknown) => !isSeparator(item))
    .map(nameOf);
};

describe('TASK 116: the trial splits only seven big buttons', () => {
  it('only the measured commands keep the split markup', () => {
    for (const name of [
      'pasteAll',
      'insertTable',
      'insertPivotTable',
      'editingAutoSum',
      'formulaAutoSum',
      'dataValidation',
      'templateDesignMode',
      'focusCell',
    ]) {
      expect(isTrialLargeSplit(name), name).toBe(true);
    }
    for (const name of [
      'addChartElement',
      'quickLayout',
      'changeColors',
      'chartStyle',
      'sparklineGallery',
      'insertPicture',
      'insertShape',
      'insertFormControlShape',
      'margins',
      'orientation',
      'paperSize',
      'printArea',
      'breaks',
      'formulaFinancial',
      'logicalFormula',
      'formulaText',
      'formulaDateTime',
      'formulaLookupReference',
      'formulaMathTrig',
      'moreFunctions',
      'calculationOptionsPanel',
      'whatIfAnalysis',
      'viewportFreezePanes',
    ]) {
      expect(isTrialLargeSplit(name), name).toBe(false);
    }
  });
});

describe('TASK 116: Add Chart Element flyout structure', () => {
  it('the config keeps the trial row order for the full cartesian family', () => {
    expect(rowNames(addChartElementNode())).toEqual(CHART_ELEMENT_ROWS);
    expect(CHART_ELEMENT_ROWS).toEqual([
      'axes',
      'axisTitles',
      'chartTitle',
      'errorBars',
      'gridLines',
      'dataLabels',
      'legend',
      'trendline',
    ]);
  });

  it.each(Object.entries(TRIAL_ROWS))(
    'chart type %s shows exactly the trial rows %j',
    (typeName, rows) => {
      expect(chartElementMenuRows(CT[typeName])).toEqual(rows);
    },
  );

  it.each(Object.entries(TRIAL_LABELS))(
    'chart type %s offers the trial Data Labels positions %j',
    (typeName, labels) => {
      const items = chartElementDataLabelItems(CT[typeName]).map((name) =>
        name.replace(/^dataLabels?/, ''),
      );
      expect(items).toEqual(labels);
    },
  );

  it('the flyout renders those rows for the selected chart (pie: three rows, no Secondary axis items)', () => {
    const { d, sheet } = makeDesigner();
    const node = addChartElementNode();
    selectChart(sheet, 'pie');
    const pruned = pruneAddChartElementMenu(d, node) as any;
    expect(rowNames(pruned)).toEqual(TRIAL_ROWS.pie);
    expect(itemNames(pruned, 'dataLabels')).toEqual([
      'dataLabelsNone',
      'dataLabelsCenter',
      'dataLabelsInsideEnd',
      'dataLabelsOutsideEnd',
      'dataLabelBestFit',
      'dataLabelsMoreDataLabelsOption',
    ]);
  });

  it('a column chart hides the Secondary-axis rows, a secondary-axis chart shows them', () => {
    const { d, sheet } = makeDesigner();
    const node = addChartElementNode();
    selectChart(sheet, 'columnClustered');
    const plain = pruneAddChartElementMenu(d, node) as any;
    expect(itemNames(plain, 'axes')).toEqual([
      'axesPrimaryHorizontal',
      'axesPrimaryVertical',
      'axesMoreAxisOption',
    ]);
    expect(itemNames(plain, 'gridLines')).toEqual([
      'gridLinesPrimaryMajorHorizontal',
      'gridLinesPrimaryMajorVertical',
      'gridLinesPrimaryMinorHorizontal',
      'gridLinesPrimaryMinorVertical',
      'gridLinesMoreGridLinesOption',
    ]);
    const { d: d2, sheet: sheet2 } = makeDesigner();
    selectChart(sheet2, 'line', { secondary: true });
    const withSecondary = pruneAddChartElementMenu(d2, node) as any;
    expect(itemNames(withSecondary, 'axes')).toEqual([
      'axesPrimaryHorizontal',
      'axesPrimaryVertical',
      'axesSecondaryHorizontal',
      'axesSecondaryVertical',
      'axesMoreAxisOption',
    ]);
    expect(
      itemNames(withSecondary, 'gridLines').filter((n: string) =>
        /Secondary/.test(n),
      ),
    ).toHaveLength(4);
    expect(itemNames(withSecondary, 'dataLabels')).toEqual([
      'dataLabelsNone',
      'dataLabelsCenter',
      'dataLabelsLeft',
      'dataLabelsRight',
      'dataLabelsAbove',
      'dataLabelsBelow',
      'dataLabelsMoreDataLabelsOption',
    ]);
  });

  it('chartHasSecondaryAxis reads the public series axisGroup', () => {
    const { sheet } = makeDesigner();
    const plain = selectChart(sheet, 'columnClustered');
    expect(chartHasSecondaryAxis(plain)).toBe(false);
    const { sheet: sheet2 } = makeDesigner();
    const combo = selectChart(sheet2, 'line', { secondary: true });
    expect(chartHasSecondaryAxis(combo)).toBe(true);
  });
});
