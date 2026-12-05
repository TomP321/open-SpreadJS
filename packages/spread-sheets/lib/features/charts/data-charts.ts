/**
 * The DataCharts model (TASK 39 family 4): boxWhisker, funnel, paretoLine,
 * regionMap, sunburst, treemap and waterfall. The trial (19.2.5 charts
 * plugin) serialises these types NOT with `plotArea.chartGroups` but with a
 * `plotArea.plotAreaRegion` whose `series[]` entries carry a `layoutId`
 * (16..22), a `dataId`, `tx.txData.f.formula` and a `formulaObj`
 * {strDim, numDim, strDimDir:1, numDimDir:1}. Every structural detail here
 * was measured black-box from the official trial via `chart.toJSON()` in the
 * apps/compare dual-runtime harness (out dir .probe/chart-comparison/f3).
 */
import type { Worksheet } from '../../worksheet.ts';
import type { JsonRecord } from './types.ts';
import type { DataBuildInput } from './data-charts-input.ts';
import {
  DATA_LAYOUT_ID,
  LAYOUT_PUBLIC_TYPE,
  DATA_CAT_GAP,
} from './data-charts-layout.ts';
import { LINE_COLOR, txPr } from './defaults.ts';
import { DEFAULT_COLOR_LIST } from './color-schemes.ts';
import { parseRanges } from './refs.ts';
import { dataSeries } from './data-charts-series.ts';
import {
  dataCatAxis,
  dataValAxis,
  dataLegend,
  dataTitle,
} from './data-charts-style.ts';

export type { DataBuildInput } from './data-charts-input.ts';
export {
  DATA_LAYOUT_ID,
  LAYOUT_PUBLIC_TYPE,
  DATA_CAT_GAP,
  isDataChartType,
} from './data-charts-layout.ts';
export { dataChartPalette } from './data-charts-palette.ts';

/** Full chartSpace for the seven DataCharts types (trial-observed). */
export function buildDataChartSpace(
  input: DataBuildInput,
  sheet?: Worksheet,
): JsonRecord {
  const space: JsonRecord = {
    typeName: 'chartSpace',
    roundedCorners: false,
    colorScheme: [0, [...DEFAULT_COLOR_LIST]],
    spPr: {
      solidFill: { schemeClr: { val: 0 } },
      ln: { solidFill: { schemeClr: { ...LINE_COLOR } }, w: 1 },
    },
    txPr: txPr(undefined, true),
  };
  if (input.colorSchemeList)
    space.colorScheme = [0, [...input.colorSchemeList]];
  const layoutId = DATA_LAYOUT_ID[Number(input.chartType)];
  const rect = parseRanges(input.dataRange)[0];
  const series = rect ? dataSeries(input, rect, input.sheetName, sheet) : [];
  const plotArea: JsonRecord = {
    // Trial (TASK 39, synchronous `chart.toJSON()`): at creation the plot surface carries the
    // no-fill only; the no-line marker arrives with the first layout pass (see `Chart`'s
    // `_lnReady` deferral and `refreshPlotAreaSpPr`).
    plotAreaRegion: { plotSurface: { spPr: { noFill: true } }, series },
  };
  const gap = DATA_CAT_GAP[layoutId];
  if (gap !== undefined)
    plotArea.axes =
      layoutId === 22 ? [dataCatAxis(gap), dataValAxis()] : [dataCatAxis(gap)];
  const chart: JsonRecord = {
    title: dataTitle(),
    autoTitleDeleted: false,
    plotArea,
    plotVisOnly: true,
    dispBlanksAs: layoutId === 20 || layoutId === 21 ? 2 : 1,
    dispNaAsBlank: false,
  };
  if (layoutId === 16 || layoutId === 18 || layoutId === 19)
    chart.legend = dataLegend(4);
  if (layoutId === 21 || layoutId === 22) chart.legend = dataLegend(1);
  if (layoutId === 22)
    space.fmtOvrs = [0, 1, 2].map((idx) => ({ idx, spPr: { ln: { w: 0 } } }));
  space.chart = chart;
  return space;
}

/** Rebuilds the plotAreaRegion series for a new data range/orientation. */
export function rebuildDataRefs(
  space: JsonRecord,
  input: DataBuildInput,
  sheet?: Worksheet,
): void {
  const rect = parseRanges(input.dataRange)[0];
  if (!rect) return;
  const layoutId = Number(
    space.chart.plotArea.plotAreaRegion.series?.[0]?.layoutId ??
      DATA_LAYOUT_ID[Number(input.chartType)],
  );
  space.chart.plotArea.plotAreaRegion.series = dataSeries(
    {
      ...input,
      chartType: LAYOUT_PUBLIC_TYPE[layoutId] ?? Number(input.chartType),
    },
    rect,
    input.sheetName,
    sheet,
  );
}

/** The `formulaObj` references of every data-chart series. */
export function dataSeriesRefs(
  space: JsonRecord,
): { name: string; category: string; value: string }[] {
  return (space.chart?.plotArea?.plotAreaRegion?.series ?? []).map(
    (ser: JsonRecord) => ({
      name: String(ser.tx?.txData?.f?.formula ?? ''),
      category: String(ser.formulaObj?.strDim ?? ''),
      value: String(ser.formulaObj?.numDim ?? ''),
    }),
  );
}
