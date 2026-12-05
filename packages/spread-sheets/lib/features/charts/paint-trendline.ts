import type { PaintContext } from './paint.ts';
import type { JsonRecord } from './types.ts';
import { resolveChartColor } from './colors-resolve.ts';
import type { PaintGroup, PaintSeries } from './paint-model.ts';
import { fitTrendline, TRENDLINE_TYPE } from './trendlines.ts';
import { dashArray } from './paint-decoration-dash.ts';
import { strokeSequence } from './paint-trendline-sequence.ts';
import { strokeTrendline } from './paint-trendline-path.ts';
import { drawTrendlineLabel, trendlineEnd } from './paint-trendline-label.ts';

function trendlineColor(pc: PaintContext, tl: JsonRecord): string {
  const solid = tl.spPr?.ln?.solidFill;
  return (
    resolveChartColor(solid ?? 'accent 1 0', pc.sheet, '#4472c4') ?? '#4472c4'
  );
}

/**
 * Draw every trendline of one series. Category charts regress on the 1-based
 * category index; scatter/bubble on the real x-value. forward/backward extend
 * the drawn domain.
 */
export function drawTrendlines(
  pc: PaintContext,
  group: PaintGroup,
  ser: PaintSeries,
): void {
  const tls = ser.trendlines;
  if (!tls || !tls.length) return;
  const count = ser.values.length;
  const scatter = group.kind === 'scatter' || group.kind === 'bubble';
  // Domain x per point.
  const xs: number[] = scatter
    ? (ser.dataX ?? ser.values.map((_, i) => i + 1))
    : ser.values.map((_, i) => i + 1);
  for (const tl of tls) {
    const type = Number(tl.trendlineType ?? 1);
    const fit = fitTrendline(xs, ser.values, {
      type,
      order: Number(tl.order ?? 2),
      period: Number(tl.period ?? 2),
      intercept: tl.intercept === undefined ? undefined : Number(tl.intercept),
    });
    if (!fit.valid) continue;
    const color = trendlineColor(pc, tl);
    const width = Math.max(1, Number(tl.spPr?.ln?.w ?? 2));
    const dash = dashArray(tl.spPr?.ln?.prstDash);

    if (type === TRENDLINE_TYPE.movingAverage) {
      strokeSequence(pc, group, fit.sequence ?? [], color, width, dash);
      continue;
    }

    // Extended drawing domain.
    let domainLo: number, domainHi: number;
    if (scatter) {
      const xv = xs.filter((v) => Number.isFinite(v));
      const lo = Math.min(...xv),
        hi = Math.max(...xv);
      const span = hi - lo || 1;
      domainLo = lo - Number(tl.backward ?? 0) * span;
      domainHi = hi + Number(tl.forward ?? 0) * span;
    } else {
      domainLo = 1 - Number(tl.backward ?? 0);
      domainHi = count + Number(tl.forward ?? 0);
    }
    const valueAt = (d: number): number | null => fit.predict(d);
    const painted = strokeTrendline(
      pc,
      group,
      domainLo,
      domainHi,
      valueAt,
      color,
      width,
      dash,
    );
    if (!painted) continue;

    // Equation / R-squared label.
    const labelLines: string[] = [];
    if (tl.dispEq && fit.equation) labelLines.push(fit.equation);
    if (tl.dispRSqr && fit.rSquaredText)
      labelLines.push(`R² = ${fit.rSquaredText}`);
    if (labelLines.length) {
      const end = trendlineEnd(pc, group, domainHi, valueAt);
      if (end) drawTrendlineLabel(pc, group, labelLines, end.x, end.y);
    }
  }
}
