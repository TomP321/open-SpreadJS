import type { PaintContext } from './paint.ts';
import type { PaintGroup } from './paint-model.ts';
import type { Plot } from './paint-series-coordinates.ts';
import { formatValue } from './scale.ts';
import type { JsonRecord } from './types.ts';
import { drawMarker } from './paint-series-marker.ts';

/**
 * Radar (trial-measured on a 420x280 chart): rings are polygons through the
 * category spokes, first category at the top going clockwise; centre
 * `cy = plot.bottom - 19 - r/2`, radius `r = (plot.height + 12)/2`; value
 * labels stack on the top spoke; categories sit outside the outer vertices.
 */
export function drawRadar(
  pc: PaintContext,
  group: PaintGroup,
  plot: Plot,
): void {
  const { ctx } = pc;
  const scale = pc.model.scale;
  const cats = group.categories.length
    ? group.categories
    : (group.series[0]?.values.map((_, i) => i + 1) ?? []);
  const n = Math.max(1, cats.length);
  const r = (plot.height + 12) / 2;
  const cx = plot.x + plot.width / 2;
  const cy = plot.y + plot.height - 19 - r / 2;
  const radiusOf = (value: number) =>
    ((value - scale.min) / (scale.max - scale.min)) * r;
  const angleOf = (index: number) => -Math.PI / 2 + (index * 2 * Math.PI) / n;
  // rings (polygon through the category directions at every tick above min)
  ctx.strokeStyle = '#d9d9d9';
  ctx.lineWidth = 1;
  for (const tick of scale.ticks) {
    if (tick <= scale.min) continue;
    const rr = radiusOf(tick);
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const a = angleOf(i);
      const x = cx + rr * Math.cos(a);
      const y = cy + rr * Math.sin(a);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
  }
  // value labels on the top spoke (0..max, centred just left of the vertex)
  ctx.font = '12px Calibri, "Segoe UI", Arial, sans-serif';
  ctx.fillStyle = '#595959';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (const tick of scale.ticks)
    ctx.fillText(formatValue(tick), cx - 1, cy - radiusOf(tick) - 1);
  // series polygons — filled when the group carries `radarStyle: 2` (trial)
  const filled = (pc.chart._space.chart.plotArea?.chartGroups ?? []).some(
    (g: JsonRecord) => Number(g.chartType) === 2 && Number(g.radarStyle) === 2,
  );
  for (const ser of group.series) {
    const points: { x: number; y: number }[] = [];
    ser.values.forEach((value, index) => {
      if (value === null) return;
      const a = angleOf(index);
      const rr = radiusOf(value);
      points.push({ x: cx + rr * Math.cos(a), y: cy + rr * Math.sin(a) });
    });
    if (!points.length) continue;
    ctx.beginPath();
    points.forEach((p, i) =>
      i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y),
    );
    ctx.closePath();
    if (filled) {
      ctx.fillStyle = ser.color ?? '#4472c4';
      ctx.fill();
    } else {
      ctx.strokeStyle = ser.color ?? '#4472c4';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    if (ser.marker && !filled) {
      for (const p of points)
        drawMarker(
          ctx,
          p.x,
          p.y,
          ser.marker.shape,
          ser.marker.size,
          ser.marker.fill ?? ser.color ?? '#4472c4',
        );
    }
  }
  // category labels outside the outer ring vertices
  ctx.fillStyle = '#595959';
  ctx.font = '12px Calibri, "Segoe UI", Arial, sans-serif';
  cats.forEach((label, index) => {
    const a = angleOf(index);
    const x = cx + r * Math.cos(a);
    const y = cy + r * Math.sin(a);
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    switch (true) {
      case Math.abs(cos) < 0.05 && sin < 0:
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(String(label), cx, y - 8);
        break;
      case cos > 0.05:
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(String(label), x + 5, y + 6);
        break;
      case cos < -0.05:
        ctx.textAlign = 'right';
        ctx.textBaseline = 'top';
        ctx.fillText(String(label), x - 5, y + 6);
        break;
      default:
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(String(label), x, y + 6);
    }
  });
}
