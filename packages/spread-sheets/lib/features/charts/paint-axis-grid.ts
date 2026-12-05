import type { PaintModel } from './paint-model.ts';
import type { PaintContext } from './paint.ts';
import type { Rect } from './layout.ts';
import type { JsonRecord } from './types.ts';
import type { AxisFont } from './paint-axis-style.ts';

function hasAxisLine(model: PaintModel): boolean {
  void model;
  return true;
}

export function drawValueGrid(
  pc: PaintContext,
  plot: Rect,
  horizontal: boolean,
  scale: PaintModel['scale'],
  majorVisible: boolean,
  gridColor: string,
  minorGrid: JsonRecord | undefined,
  minorColor: string,
  showValues: boolean,
  valueLabels: string[],
  valueFont: AxisFont,
): void {
  const { ctx, model } = pc;
  // gridlines + value labels
  model.scale.ticks.forEach((tick, index) => {
    const ratio = (tick - scale.min) / (scale.max - scale.min);
    if (majorVisible && (index > 0 || !hasAxisLine(model))) {
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = Number(model.valueAxis?.majorGridlines?.spPr?.ln?.w ?? 1);
      ctx.beginPath();
      if (horizontal) {
        ctx.moveTo(plot.x + plot.width * ratio, plot.y);
        ctx.lineTo(plot.x + plot.width * ratio, plot.y + plot.height);
      } else {
        ctx.moveTo(plot.x, plot.y + plot.height * (1 - ratio));
        ctx.lineTo(plot.x + plot.width, plot.y + plot.height * (1 - ratio));
      }
      ctx.stroke();
    }
    if (minorGrid) {
      // Minor gridlines split every major interval in half (trial default).
      const mid = tick + scale.unit / 2;
      if (mid < scale.max - 1e-9) {
        const mr = (mid - scale.min) / (scale.max - scale.min);
        ctx.strokeStyle = minorColor;
        ctx.lineWidth = Number(minorGrid?.spPr?.ln?.w ?? 1);
        ctx.beginPath();
        if (horizontal) {
          ctx.moveTo(plot.x + plot.width * mr, plot.y);
          ctx.lineTo(plot.x + plot.width * mr, plot.y + plot.height);
        } else {
          ctx.moveTo(plot.x, plot.y + plot.height * (1 - mr));
          ctx.lineTo(plot.x + plot.width, plot.y + plot.height * (1 - mr));
        }
        ctx.stroke();
      }
    }
    if (showValues && valueLabels[index] !== undefined && valueLabels.length) {
      ctx.font = valueFont.font;
      ctx.fillStyle = valueFont.color;
      if (horizontal) {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillText(
          valueLabels[index],
          plot.x + plot.width * ratio,
          plot.y + plot.height + 4,
        );
      } else {
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(
          valueLabels[index],
          plot.x - 6,
          plot.y + plot.height * (1 - ratio),
        );
      }
    }
  });
}
