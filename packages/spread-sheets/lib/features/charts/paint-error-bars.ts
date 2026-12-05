import type { PaintContext } from './paint.ts';
import type { JsonRecord } from './types.ts';
import { resolveChartColor } from './colors-resolve.ts';
import type { PaintGroup, PaintSeries } from './paint-model.ts';
import { bandFor, scaleFor } from './paint-decoration-scale.ts';
import { errorAmounts } from './paint-error-amounts.ts';
import { dashArray } from './paint-decoration-dash.ts';

function errorBarColor(pc: PaintContext, eb: JsonRecord): string {
  return (
    resolveChartColor(
      eb.spPr?.ln?.solidFill ?? 'rgb(89,89,89)',
      pc.sheet,
      '#595959',
    ) ?? '#595959'
  );
}

/**
 * Draw the error bars of one series: a line through each plotted point along
 * the value axis (vertical for column/line/scatter, horizontal for bar), with
 * optional end caps.
 */
export function drawErrorBars(
  pc: PaintContext,
  group: PaintGroup,
  ser: PaintSeries,
  serIndex: number,
): void {
  const errorBars = ser.errBars;
  if (!errorBars || !errorBars.length) return;
  const { ctx } = pc;
  const band = bandFor(pc, group);
  const scale = scaleFor(pc, group);
  const count = Math.max(1, group.categories.length);
  const horizontal = group.horizontal;
  const blanksAs = Number(pc.chart._space.chart.dispBlanksAs ?? 1);
  const valueRatio = (v: number) => (v - scale.min) / (scale.max - scale.min);

  // Category-axis pixel for the series' points, and the individual bar centre.
  const seriesN = group.series.length;
  const slot = (horizontal ? band.height : band.width) / count;
  const cluster = group.stacked
    ? slot / (1 + group.gapWidth)
    : (slot * seriesN) / (seriesN + group.gapWidth);
  const barW = group.stacked
    ? cluster
    : cluster / (1 + (seriesN - 1) * (1 - group.overlap));
  const step = group.stacked || horizontal ? barW : barW * (1 - group.overlap);
  const groupSpan = group.stacked ? barW : barW + (seriesN - 1) * step;
  const si = horizontal ? seriesN - 1 - serIndex : serIndex;
  const categoryPixel = (i: number): number =>
    horizontal ? slot * (count - 1 - i) + slot / 2 : slot * i + slot / 2;
  const barCentre = (i: number): number =>
    categoryPixel(i) -
    groupSpan / 2 +
    (group.stacked ? 0 : step * si) +
    barW / 2;
  const capHalf = group.kind === 'bar' ? Math.min(barW / 2, 8) : 4;

  for (const eb of errorBars) {
    const { plus, minus } = errorAmounts(pc, ser, eb, blanksAs);
    const color = errorBarColor(pc, eb);
    const width = Math.max(1, Number(eb.spPr?.ln?.w ?? 1));
    const dash = dashArray(eb.spPr?.ln?.prstDash);
    const noEndCap = eb.noEndCap === true;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    for (let i = 0; i < ser.values.length; i++) {
      const v = ser.values[i];
      if (v === null || !Number.isFinite(v)) continue;
      const plusAmount = plus[i];
      const minusAmount = minus[i];
      if (plusAmount === null && minusAmount === null) continue;
      const hi = v + (plusAmount ?? 0);
      const lo = v - (minusAmount ?? 0);
      if (horizontal) {
        const cy = group.kind === 'bar' ? barCentre(i) : categoryPixel(i);
        const a = band.x + band.width * valueRatio(lo);
        const b = band.x + band.width * valueRatio(hi);
        ctx.beginPath();
        ctx.moveTo(a, cy);
        ctx.lineTo(b, cy);
        ctx.stroke();
        if (!noEndCap) {
          ctx.beginPath();
          if (minusAmount !== null) {
            ctx.moveTo(a, cy - capHalf);
            ctx.lineTo(a, cy + capHalf);
          }
          if (plusAmount !== null) {
            ctx.moveTo(b, cy - capHalf);
            ctx.lineTo(b, cy + capHalf);
          }
          ctx.stroke();
        }
      } else {
        let cx: number;
        switch (group.kind) {
          case 'bar':
            cx = barCentre(i);
            break;
          case 'scatter':
          case 'bubble':
            cx =
              pc.model.xScale.max > pc.model.xScale.min
                ? band.x +
                  (band.width *
                    ((ser.dataX?.[i] ?? ser.values[i] ?? 0) -
                      pc.model.xScale.min)) /
                    (pc.model.xScale.max - pc.model.xScale.min)
                : band.x;
            break;
          case 'line':
            cx = band.x + (band.width * (i + 0.5)) / count;
            break;
          case 'area':
            cx = band.x + band.width * (count > 1 ? i / (count - 1) : 0.5);
            break;
          default:
            cx = categoryPixel(i);
        }
        const yHi = band.y + band.height * (1 - valueRatio(hi));
        const yLo = band.y + band.height * (1 - valueRatio(lo));
        ctx.beginPath();
        ctx.moveTo(cx, yLo);
        ctx.lineTo(cx, yHi);
        ctx.stroke();
        if (!noEndCap) {
          ctx.beginPath();
          if (minusAmount !== null) {
            ctx.moveTo(cx - capHalf, yLo);
            ctx.lineTo(cx + capHalf, yLo);
          }
          if (plusAmount !== null) {
            ctx.moveTo(cx - capHalf, yHi);
            ctx.lineTo(cx + capHalf, yHi);
          }
          ctx.stroke();
        }
      }
    }
    ctx.setLineDash([]);
  }
}
