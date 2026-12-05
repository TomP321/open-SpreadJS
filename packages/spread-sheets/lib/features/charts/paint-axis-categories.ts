import type { PaintContext } from './paint.ts';
import type { Rect } from './layout.ts';
import type { PaintGroup } from './paint-model.ts';
import { AXIS_FONT } from './paint-axis-style.ts';
import type { AxisFont } from './paint-axis-style.ts';
import { formatAxisNumber } from './scale.ts';

export function drawCategoryLabels(
  pc: PaintContext,
  plot: Rect,
  primary: PaintGroup,
  horizontal: boolean,
  showCategories: boolean,
  catFont: AxisFont,
  labelColor: string,
): boolean {
  const { ctx, model } = pc;
  // category labels (scatter/bubble: numeric x-axis tick labels instead)
  if (primary.kind === 'scatter' || primary.kind === 'bubble') {
    if (showCategories) {
      const x = model.xScale;
      ctx.font = AXIS_FONT;
      ctx.fillStyle = labelColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      x.ticks.forEach((tick) => {
        const ratio = x.max > x.min ? (tick - x.min) / (x.max - x.min) : 0;
        ctx.fillText(
          formatAxisNumber(tick),
          plot.x + plot.width * ratio,
          plot.y + plot.height + 4,
        );
      });
    }
    return true;
  }
  if (showCategories && primary.categories.length) {
    ctx.font = catFont.font;
    ctx.fillStyle = catFont.color;
    const count = primary.categories.length;
    const tickBased = primary.kind === 'line' || primary.kind === 'area';
    primary.categories.forEach((label, index) => {
      const text = String(label);
      if (horizontal) {
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        const slot = plot.height / count;
        ctx.fillText(
          text,
          plot.x - 6,
          plot.y + slot * (count - 1 - index) + slot / 2,
        );
      } else {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        let x: number;
        if (primary.kind === 'line')
          x = plot.x + (plot.width * (index + 0.5)) / count;
        else if (tickBased && count > 1)
          x = plot.x + (plot.width * index) / (count - 1);
        else x = plot.x + (plot.width * index) / count + plot.width / count / 2;
        ctx.fillText(text, x, plot.y + plot.height + 4);
      }
    });
  }
  return false;
}
