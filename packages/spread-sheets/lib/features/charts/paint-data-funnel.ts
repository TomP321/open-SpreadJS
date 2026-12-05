import { readSeriesData } from './data.ts';
import { AXIS_FONT, LABEL } from './paint-data-style.ts';
import type { Rect } from './paint-data-style.ts';

export function paintFunnel(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  data: ReturnType<typeof readSeriesData>,
): void {
  const values = (data.series[0]?.values ?? []).filter(
    (v): v is number => v !== null,
  );
  const max = values.length ? Math.max(...values) : 1;
  const plot: Rect = {
    x: 31,
    y: height * 0.2214,
    width: Math.max(10, width - 31 - 7),
    height: Math.max(10, height * (0.875 - 0.2214)),
  };
  const count = Math.max(1, data.categories.length);
  const slot = plot.height / count;
  data.categories.forEach((label, i) => {
    const v = data.series[0]?.values[i] ?? 0;
    const w = (Number(v) / max) * plot.width;
    ctx.fillStyle = 'rgb(91,155,213)';
    ctx.fillRect(
      Math.round(plot.x + (plot.width - w) / 2),
      Math.round(plot.y + slot * i),
      Math.round(w),
      Math.round(slot - 2),
    );
    ctx.font = AXIS_FONT;
    ctx.fillStyle = LABEL;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(label), plot.x - 3, plot.y + slot * i + slot / 2);
  });
}
