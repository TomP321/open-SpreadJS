import type { Worksheet } from '../../worksheet.ts';
import type { JsonRecord } from './types.ts';
import type { ChartLike } from './series.ts';
import type { PaintSeries } from './paint-model-types.ts';
import type { PaintModelState } from './paint-model-state.ts';
import { resolveRefText, resolveRefValues } from './data.ts';
import { resolveChartColor } from './colors-resolve.ts';
import { seriesFillToken } from './paint-model-series-fill.ts';

export function buildPaintSeries(chart: ChartLike, sheet: Worksheet, group: JsonRecord, ser: JsonRecord, blanksAs: number, secondaryStock: boolean, state: PaintModelState): PaintSeries {
  const values = resolveRefValues(sheet, (ser.val?.numRef ?? ser.val?.strRef ?? ser.yVal?.numRef ?? {}).f ?? '', blanksAs);
  const xValues = resolveRefValues(sheet, (ser.xVal?.numRef ?? {}).f ?? '', blanksAs);
  const token = seriesFillToken(chart, ser, group);
  const color = resolveChartColor(token, sheet);
  const pointSchemeIdx = Number(chart._space.colorScheme?.[0] ?? 0);
  const pointTokenList = pointSchemeIdx !== 0 && (chart._space.colorScheme?.[1] as string[] | undefined)?.length
    ? (chart._space.colorScheme[1] as string[]) : [];
  const dPt: JsonRecord[] = Array.isArray(ser.dPt) ? ser.dPt : [];
  const pointColors = values.map((_, i) => {
    const point = dPt.find(p => Number(p.idx) === i);
    const fallback = pointTokenList.length ? pointTokenList[i % pointTokenList.length] : `accent ${(i % 6) + 1} 0`;
    return resolveChartColor(point?.spPr?.solidFill ?? fallback, sheet);
  });
  for (const value of values) {
    if (value === null || secondaryStock) continue;
    state.dataMin = Math.min(state.dataMin, value);
    state.dataMax = Number.isNaN(state.dataMax) ? value : Math.max(state.dataMax, value);
  }
  for (const value of xValues) {
    if (value === null) continue;
    state.xMin = Math.min(state.xMin, value);
    state.xMax = Number.isNaN(state.xMax) ? value : Math.max(state.xMax, value);
  }
  const marker = ser.marker && Number(ser.marker.symbol ?? 4) !== 4
    ? { shape: Number(ser.marker.symbol), size: Number(ser.marker.size ?? 7), fill: color }
    : null;
  const sizes = Number(group.chartType) === 3
    ? (ser.bubbleSize?.numRef
      ? resolveRefValues(sheet, ser.bubbleSize.numRef.f ?? '', blanksAs)
      : (Array.isArray(ser.bubbleSize?.numLit?.pt) ? ser.bubbleSize.numLit.pt.map((v: unknown) => Number(v)) : null))
    : undefined;
  if (sizes) for (const value of sizes) {
    if (value === null || Number.isNaN(value)) continue;
    state.bubbleMax = Number.isNaN(state.bubbleMax) ? value : Math.max(state.bubbleMax, value);
  }
  return {
    name: resolveRefText(sheet, ser.tx?.strRef?.f ?? ''),
    values, colorToken: token, color, fillToken: token, lineToken: token,
    marker, smooth: !!ser.smooth, dLbls: ser.dLbls ?? null,
    pointColors, explosion: Number(ser.explosion ?? 0),
    sizes: sizes ?? undefined,
    hasLine: group.chartType === 1
      ? !!ser.spPr?.ln && !ser.spPr.ln.noFill && Number(ser.spPr.ln.w ?? 2) > 0
      : undefined,
    // TASK 92: carry the raw chartSpace trendline / error-bar entries and the
    // resolved scatter x-domain into the paint model for the decoration pass.
    trendlines: Array.isArray(ser.trendline) ? (ser.trendline as JsonRecord[])
      : (Array.isArray(ser.trendlines) ? (ser.trendlines as JsonRecord[]) : null),
    errBars: Array.isArray(ser.errBars) ? (ser.errBars as JsonRecord[])
      : (ser.errBars && typeof ser.errBars === 'object' ? [ser.errBars as JsonRecord] : null),
    dataX: (group.chartType === 1 || group.chartType === 3) && xValues.length ? xValues.map(v => v ?? 0) : undefined,
  };
}
