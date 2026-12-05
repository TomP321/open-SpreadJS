import { readSeriesData } from './data.ts';
import type { JsonRecord } from './types.ts';
import { cssOf } from './paint-data-style.ts';

export function paintSunburst(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  data: ReturnType<typeof readSeriesData>,
  region: JsonRecord,
): void {
  const values = data.series[0]?.values ?? [];
  const cats = data.categories;
  const dataPoints: JsonRecord[] = region.series?.[0]?.dataPt ?? [];
  const items = cats
    .map((label, i) => ({
      label: String(label),
      value: Math.max(0, Number(values[i] ?? 0)),
      color: dataPoints[i]?.spPr?.solidFill
        ? cssOf(dataPoints[i].spPr.solidFill)
        : `rgb(91,155,213)`,
    }))
    .filter((it) => it.value > 0)
    .sort((a, b) => b.value - a.value);
  const total = items.reduce((sum, it) => sum + it.value, 0) || 1;
  const top = 38;
  const bottom = height - 11;
  const cx = width / 2 - 1.5;
  const cy = (top + bottom) / 2;
  const rOuter = (bottom - top) / 2 + 1.5;
  const rInner = rOuter / 3;
  let angle = -Math.PI / 2;
  items.forEach((it) => {
    const sweep = (it.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, rOuter, angle, angle + sweep, false);
    ctx.arc(cx, cy, rInner, angle + sweep, angle, true);
    ctx.closePath();
    ctx.fillStyle = it.color;
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    // category label
    const mid = angle + sweep / 2;
    const lx = cx + Math.cos(mid) * (rInner + (rOuter - rInner) * 0.56);
    const ly = cy + Math.sin(mid) * (rInner + (rOuter - rInner) * 0.56);
    ctx.font = '12px Calibri, "Segoe UI", Arial, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(it.label, lx, ly);
    angle += sweep;
  });
}
