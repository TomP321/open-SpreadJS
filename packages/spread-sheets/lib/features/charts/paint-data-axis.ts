import { AXIS_FONT, GRID, LABEL } from './paint-data-style.ts';
import type { Rect } from './paint-data-style.ts';
import { computeScale, formatAxisNumber } from './scale.ts';

export function drawValueAxis(
  ctx: CanvasRenderingContext2D,
  plot: Rect,
  scale: ReturnType<typeof computeScale>,
  showValues: boolean,
): void {
  scale.ticks.forEach((tick) => {
    const ratio = (tick - scale.min) / (scale.max - scale.min);
    const y = Math.round(plot.y + plot.height * (1 - ratio)) + 0.5;
    ctx.strokeStyle = GRID;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(plot.x, y);
    ctx.lineTo(plot.x + plot.width, y);
    ctx.stroke();
    if (showValues) {
      ctx.font = AXIS_FONT;
      ctx.fillStyle = LABEL;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        formatAxisNumber(tick),
        plot.x - 6,
        plot.y + plot.height * (1 - ratio),
      );
    }
  });
  ctx.strokeStyle = GRID;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(Math.round(plot.x) + 0.5, plot.y);
  ctx.lineTo(Math.round(plot.x) + 0.5, plot.y + plot.height);
  ctx.stroke();
}
