import type { PaintContext } from './paint.ts';
import type { JsonRecord } from './types.ts';
import { resolveChartColor } from './colors-resolve.ts';
import type { PaintGroup, PaintSeries } from './paint-model.ts';
import { bandFor, scaleFor } from './paint-decoration-scale.ts';
import { errorAmounts } from './paint-error-amounts.ts';
import { dashArray } from './paint-decoration-dash.ts';

function errorBarColor(pc: PaintContext, eb: JsonRecord): string {
  return resolveChartColor(eb.spPr?.ln?.solidFill ?? 'rgb(89,89,89)', pc.sheet, '#595959') ?? '#595959';
}

/**
 * Draw the error bars of one series: a line through each plotted point along
 * the value axis (vertical for column/line/scatter, horizontal for bar), with
 * optional end caps.
 */
export function drawErrorBars(pc: PaintContext, group: PaintGroup, ser: PaintSeries, serIndex: number): void {
  const ebs = ser.errBars;
  if (!ebs || !ebs.length) return;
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
  const cluster = group.stacked ? slot / (1 + group.gapWidth) : (slot * seriesN) / (seriesN + group.gapWidth);
  const barW = group.stacked ? cluster : cluster / (1 + (seriesN - 1) * (1 - group.overlap));
  const step = group.stacked || horizontal ? barW : barW * (1 - group.overlap);
  const groupSpan = group.stacked ? barW : barW + (seriesN - 1) * step;
  const si = horizontal ? seriesN - 1 - serIndex : serIndex;
  const categoryPixel = (i: number): number => (horizontal ? slot * (count - 1 - i) + slot / 2 : slot * i + slot / 2);
  const barCentre = (i: number): number => categoryPixel(i) - groupSpan / 2 + (group.stacked ? 0 : step * si) + barW / 2;
  const capHalf = group.kind === 'bar' ? Math.min(barW / 2, 8) : 4;

  for (const eb of ebs) {
    const { plus, minus } = errorAmounts(pc, ser, eb, blanksAs);
    const color = errorBarColor(pc, eb);
    const width = Math.max(1, Number(eb.spPr?.ln?.w ?? 1));
    const dash = dashArray(eb.spPr?.ln?.prstDash);
    const noCap = eb.noEndCap === true;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    for (let i = 0; i < ser.values.length; i++) {
      const v = ser.values[i];
      if (v === null || !Number.isFinite(v)) continue;
      const plusAmt = plus[i];
      const minusAmt = minus[i];
      if (plusAmt === null && minusAmt === null) continue;
      const hi = v + (plusAmt ?? 0);
      const lo = v - (minusAmt ?? 0);
      if (horizontal) {
        const cy = group.kind === 'bar' ? barCentre(i) : categoryPixel(i);
        const a = band.x + band.width * valueRatio(lo);
        const b = band.x + band.width * valueRatio(hi);
        ctx.beginPath();
        ctx.moveTo(a, cy);
        ctx.lineTo(b, cy);
        ctx.stroke();
        if (!noCap) {
          ctx.beginPath();
          if (minusAmt !== null) { ctx.moveTo(a, cy - capHalf); ctx.lineTo(a, cy + capHalf); }
          if (plusAmt !== null) { ctx.moveTo(b, cy - capHalf); ctx.lineTo(b, cy + capHalf); }
          ctx.stroke();
        }
      } else {
        const cx = group.kind === 'bar' ? barCentre(i)
          : (group.kind === 'scatter' || group.kind === 'bubble')
            ? (pc.model.xScale.max > pc.model.xScale.min ? band.x + band.width * (((ser.dataX?.[i] ?? ser.values[i] ?? 0)) - pc.model.xScale.min) / (pc.model.xScale.max - pc.model.xScale.min) : band.x)
            : group.kind === 'line' ? band.x + band.width * (i + 0.5) / count
              : group.kind === 'area' ? band.x + band.width * (count > 1 ? i / (count - 1) : 0.5)
                : categoryPixel(i);
        const yHi = band.y + band.height * (1 - valueRatio(hi));
        const yLo = band.y + band.height * (1 - valueRatio(lo));
        ctx.beginPath();
        ctx.moveTo(cx, yLo);
        ctx.lineTo(cx, yHi);
        ctx.stroke();
        if (!noCap) {
          ctx.beginPath();
          if (minusAmt !== null) { ctx.moveTo(cx - capHalf, yLo); ctx.lineTo(cx + capHalf, yLo); }
          if (plusAmt !== null) { ctx.moveTo(cx - capHalf, yHi); ctx.lineTo(cx + capHalf, yHi); }
          ctx.stroke();
        }
      }
    }
    ctx.setLineDash([]);
  }
}
