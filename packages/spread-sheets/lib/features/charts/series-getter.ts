import type { JsonRecord } from './types.ts';
import { GroupType } from './types.ts';
import { colorObjectToGetter } from './tokens.ts';
import { DEFAULT_COLOR_LIST } from './color-schemes.ts';
import type { ChartLike } from './series-model.ts';
import { axisGroupOf } from './series-model.ts';
import { groupPublicType } from './series-type.ts';
import { seriesColor, borderFor, markerSymbol } from './series-color-style.ts';
import { dataLabelsFor } from './series-labels.ts';
import { dataSeriesGetter } from './series-data-getter.ts';
import { chartSeriesName, trendlineToPublic } from './series-trendline.ts';
import { errBarsToPublic } from './series-error-bars.ts';

function bubbleOptions(group: JsonRecord, ser: JsonRecord): JsonRecord {
  if (group.chartType !== GroupType.bubble) return {};
  return {
    ...(ser.bubbleSize?.numRef?.f
      ? { bubbleSizes: ser.bubbleSize.numRef.f }
      : {}),
    bubbleScale: Number(group.bubbleScale ?? 100),
  };
}

function seriesTransparency(
  ser: JsonRecord,
  isPie: boolean,
  isDoughnut: boolean,
  idx: number,
): JsonRecord {
  if (
    (!isPie && !isDoughnut) ||
    idx === 0 ||
    (isDoughnut ? idx > 0 : !!ser.dLbls?.spPr)
  ) {
    return {
      backColorTransparency: Number(
        ser.spPr?.solidFill?.alphaMod
          ? (100000 - ser.spPr.solidFill.alphaMod) / 1000
          : 0,
      ),
    };
  }
  return {};
}

function seriesTrendlines(
  chart: ChartLike,
  ser: JsonRecord,
): JsonRecord[] | null {
  if (Array.isArray(ser.trendline) && ser.trendline.length)
    return ser.trendline.map((t: JsonRecord) =>
      trendlineToPublic(t, chartSeriesName(chart, ser)),
    );
  if (Array.isArray(ser.trendlines) && ser.trendlines.length)
    return ser.trendlines.map((t: JsonRecord) =>
      trendlineToPublic(t, chartSeriesName(chart, ser)),
    );
  return null;
}

export function seriesGetter(
  chart: ChartLike,
  group: JsonRecord,
  ser: JsonRecord,
  points = 0,
): JsonRecord {
  if (group.plotSurface !== undefined)
    return dataSeriesGetter(chart, group, ser, points);
  const isBar = group.chartType === GroupType.bar;
  const isPie = group.chartType === GroupType.pie;
  const isDoughnut = group.chartType === GroupType.doughnut;
  const idx = Number(ser.idx ?? 0);
  const out: JsonRecord = {
    name: ser.tx?.strRef?.f ?? '',
    xValues:
      (
        ser.cat?.strRef ??
        ser.cat?.numRef ??
        ser.xVal?.numRef ??
        ser.xVal?.strRef ??
        {}
      ).f ?? '',
    yValues:
      (ser.val?.numRef ?? ser.val?.strRef ?? ser.yVal?.numRef ?? {}).f ?? '',
    chartType: groupPublicType(group),
    axisGroup: axisGroupOf(chart, group),
    ...bubbleOptions(group, ser),
    backColor: isPie || isDoughnut ? 'auto' : seriesColor(chart, ser, group),
    // Pie/doughnut series report backColorTransparency only past the first ring
    // once the series owns a styled label entry — trial quirk measured black-box.
    ...seriesTransparency(ser, isPie, isDoughnut, idx),
    border: borderFor(chart, group, ser),
    errorBars:
      Array.isArray(ser.errBars) && ser.errBars.length
        ? errBarsToPublic(ser.errBars)
        : null,
    trendlines: seriesTrendlines(chart, ser),
    dataLabels: dataLabelsFor(chart, group, ser),
    dataPoints: {},
    plotVisibleOnly:
      chart._ignoreHidden !== undefined
        ? !!chart._ignoreHidden
        : ser.plotVisOnly !== false,
  };
  const makePoint = (i: number): JsonRecord => {
    const palette: string[] = chart._space.colorScheme?.[1]?.length
      ? chart._space.colorScheme[1]
      : DEFAULT_COLOR_LIST;
    const dpt = (ser.dPt ?? []).find((p: JsonRecord) => Number(p.idx) === i);
    return {
      backColor: dpt?.spPr?.solidFill
        ? colorObjectToGetter(dpt.spPr.solidFill)
        : (palette[i % palette.length] ?? 'accent 1 0'),
      backColorTransparency: 0,
      border: {
        color: 'rgb(255,255,255)',
        transparency: 0,
        width: 2,
        lineType: 0,
      },
    };
  };
  if (isDoughnut)
    for (let i = 0; i < points; i++) out.dataPoints[String(i)] = makePoint(i);
  else if (isPie) {
    if (idx === 0)
      for (let i = 0; i < points; i++) out.dataPoints[String(i)] = makePoint(i);
    else if (points > 0) out.dataPoints['0'] = makePoint(0);
  }
  if (isBar) {
    if (group.barDir !== 0)
      out.invertIfNegative = ser.invertIfNegative === true;
    out.invertColor = 'rgb(255,255,255)';
    out.gapWidth = Number(group.gapWidth ?? 150) / 100;
    out.overlap = Number(group.overlap ?? 0) / 100;
  }
  const symbol = markerSymbol(chart, group, ser);
  if (symbol) out.symbol = symbol;
  // Trial: line groups, every scatter variant EXCEPT plain xyScatter
  // (markers-only, `ln {noFill}`) and stock groups report a `smooth` flag.
  const scatterSmoothFlag =
    (group.chartType === GroupType.scatter &&
      (Number(group.scatterStyle ?? 2) !== 2 || !ser.spPr?.ln?.noFill)) ||
    group.chartType === GroupType.stock;
  if (group.chartType === GroupType.line || scatterSmoothFlag)
    out.smooth = ser.smooth === true || group.smooth === true;
  if (group.chartType === GroupType.pie)
    out.startAngle = Number(group.firstSliceAng ?? 0);
  if (group.chartType === GroupType.doughnut) {
    out.startAngle = Number(group.firstSliceAng ?? 0);
    out.doughnutHoleSize = Number(group.holeSize ?? 75) / 100;
  }
  return out;
}
