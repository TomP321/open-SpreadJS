import type { PaintContext } from './paint.ts';
import type { Rect } from './layout.ts';
import type { JsonRecord } from './types.ts';
import { resolveChartColor } from './colors-resolve.ts';
import { AXIS_FONT } from './paint-axis-style.ts';
import { formatAxisNumber } from './scale.ts';

export function drawAxisLines(
  pc: PaintContext,
  plot: Rect,
  horizontal: boolean,
  axesInfo: JsonRecord,
  labelColor: string,
): void {
  const { ctx, model } = pc;
  // axis lines
  ctx.strokeStyle =
    resolveChartColor(
      model.valueAxis?.spPr?.ln?.solidFill ?? 'text 1 85',
      pc.sheet,
      '#d9d9d9',
    ) ?? '#d9d9d9';
  ctx.lineWidth = Number(model.valueAxis?.spPr?.ln?.w ?? 1);
  ctx.beginPath();
  if (horizontal) {
    ctx.moveTo(Math.round(plot.x) + 0.5, plot.y);
    ctx.lineTo(Math.round(plot.x) + 0.5, plot.y + plot.height);
    ctx.moveTo(plot.x, Math.round(plot.y + plot.height) + 0.5);
    ctx.lineTo(plot.x + plot.width, Math.round(plot.y + plot.height) + 0.5);
  } else {
    ctx.moveTo(Math.round(plot.x) + 0.5, plot.y);
    ctx.lineTo(Math.round(plot.x) + 0.5, plot.y + plot.height);
    ctx.moveTo(plot.x, Math.round(plot.y + plot.height) + 0.5);
    ctx.lineTo(plot.x + plot.width, Math.round(plot.y + plot.height) + 0.5);
  }
  ctx.stroke();
  // Secondary value axis: light vertical line at the plot right edge plus its
  // own tick labels (the trial draws no secondary gridlines).
  const s2 = pc.model.secondaryScale;
  if (
    s2 &&
    pc.model.secondaryValueAxis &&
    axesInfo.secondaryValue?.visible !== false
  ) {
    const right = plot.x + plot.width;
    ctx.strokeStyle = '#f4f4f4';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(Math.round(right) + 1.5, plot.y);
    ctx.lineTo(Math.round(right) + 1.5, plot.y + plot.height);
    ctx.stroke();
    ctx.font = AXIS_FONT;
    ctx.fillStyle = labelColor;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    s2.ticks.forEach((tick) => {
      const ratio = (tick - s2.min) / (s2.max - s2.min);
      ctx.fillText(
        formatAxisNumber(tick),
        right + 7,
        plot.y + plot.height * (1 - ratio),
      );
    });
  }
}
