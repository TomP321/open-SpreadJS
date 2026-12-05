import type { JsonRecord } from './types.ts';
import { GroupType } from './types.ts';
import { ACCENT_SOLID } from './defaults.ts';
import { buildDataLabelEntry } from './dlabels.ts';
import { tokenToColorObject } from './tokens.ts';
import type { ChartLike } from './series-model.ts';
import { groupPublicType } from './series-type.ts';
import { trendlineToOoxml } from './series-trendline.ts';
import { errBarsToOoxml } from './series-error-bars.ts';

function toRef(formula: unknown, numeric: boolean): JsonRecord {
  const f = String(formula ?? '');
  return numeric
    ? { numRef: { f, numCache: { formatCode: 'General' } } }
    : { strRef: { f } };
}

export function applySeriesOptions(
  chart: ChartLike,
  group: JsonRecord,
  ser: JsonRecord,
  options: JsonRecord,
): void {
  void chart;
  if (group.plotSurface !== undefined) {
    // DataCharts series carry `tx.txData` / `formulaObj` instead of strRef/numRef.
    if (options.name !== undefined)
      ser.tx = { txData: { f: { formula: String(options.name) } } };
    if (options.xValues !== undefined)
      ser.formulaObj = {
        ...(ser.formulaObj ?? {}),
        strDim: String(options.xValues),
      };
    if (options.yValues !== undefined)
      ser.formulaObj = {
        ...(ser.formulaObj ?? {}),
        numDim: String(options.yValues),
      };
    return;
  }
  const xyFamily =
    group.chartType === GroupType.scatter ||
    group.chartType === GroupType.bubble;
  if (options.name !== undefined)
    ser.tx = { strRef: { f: String(options.name) } };
  if (options.xValues !== undefined) {
    if (xyFamily) ser.xVal = toRef(options.xValues, true);
    else ser.cat = toRef(options.xValues, false);
  }
  if (options.yValues !== undefined) {
    if (xyFamily) ser.yVal = toRef(options.yValues, true);
    else ser.val = toRef(options.yValues, true);
  }
  if (
    options.bubbleSizes !== undefined &&
    group.chartType === GroupType.bubble
  ) {
    ser.bubbleSize = toRef(options.bubbleSizes, true);
  }
  if (options.backColor !== undefined) {
    ser.spPr = ser.spPr ?? {};
    const obj =
      tokenToColorObject(options.backColor) ?? tokenToColorObject('accent 1 0');
    if (options.backColor === 'auto') delete ser.spPr.solidFill;
    else ser.spPr.solidFill = obj;
  }
  if (options.border !== undefined) {
    ser.spPr = ser.spPr ?? {};
    const border: JsonRecord = options.border;
    ser.spPr.ln = {
      ...(border.color
        ? { solidFill: tokenToColorObject(border.color) ?? ACCENT_SOLID(1) }
        : { noFill: true }),
      w: Number(border.width ?? 0),
      prstDash: Number(border.lineType ?? 0),
    };
    if (ser.spPr.ln.noFill) delete ser.spPr.ln.solidFill;
  }
  if (options.dataLabels !== undefined) {
    const d: JsonRecord = options.dataLabels;
    ser.dLbls = buildDataLabelEntry({
      existing: ser.dLbls,
      chartType: groupPublicType(group),
      idx: Number(ser.idx ?? 0),
      position: d.position,
      value: d,
      overwrite: true,
    });
  }
  // TASK 92: trendlines / error bars set through the public API are converted to
  // the chartSpace `c:trendline` / `c:errBars` the trial stores (and renders).
  if (options.trendlines !== undefined) {
    if (!options.trendlines) delete ser.trendline;
    else {
      const trendlines: JsonRecord[] = options.trendlines;
      ser.trendline = trendlines.map(trendlineToOoxml);
    }
  }
  if (options.errorBars !== undefined) {
    if (!options.errorBars) delete ser.errBars;
    else {
      const arr = errBarsToOoxml(options.errorBars);
      if (arr.length) ser.errBars = arr;
      else delete ser.errBars;
    }
  }
  if (typeof options.gapWidth === 'number')
    group.gapWidth = Math.round(options.gapWidth * 100);
  if (typeof options.overlap === 'number')
    group.overlap = Math.round(options.overlap * 100);
  if (typeof options.doughnutHoleSize === 'number')
    group.holeSize = Math.round(options.doughnutHoleSize * 100);
  if (typeof options.startAngle === 'number')
    group.firstSliceAng = Math.round(options.startAngle);
  if (options.invertIfNegative !== undefined)
    ser.invertIfNegative = !!options.invertIfNegative;
  if (options.smooth !== undefined) ser.smooth = !!options.smooth;
  if (options.symbol !== undefined) {
    const s: JsonRecord = options.symbol;
    ser.marker = {
      ...(ser.marker ?? {}),
      symbol: Number(s.shape ?? 0),
      size: Number(s.size ?? 7),
    };
  }
}
