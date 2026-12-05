import type { Rect } from './layout.ts';
import type { JsonRecord } from './types.ts';
import type { AxisFont } from './paint-axis-style.ts';

export function drawAxisTitles(
  ctx: CanvasRenderingContext2D,
  plot: Rect,
  axesInfo: JsonRecord,
  showValues: boolean,
  showCategories: boolean,
  horizontal: boolean,
  valueFont: AxisFont,
  catFont: AxisFont,
): void {
  // Axis titles (chart.axes({ primaryValue: { title: {...} } })).
  const valTitleText = String(axesInfo.primaryValue?.title?.text ?? '');
  if (valTitleText && showValues) {
    ctx.font = valueFont.font;
    ctx.fillStyle = valueFont.color;
    ctx.save();
    ctx.translate(Math.max(10, plot.x - 14), plot.y + plot.height / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(valTitleText, 0, 0);
    ctx.restore();
  }
  const catTitleText = String(axesInfo.primaryCategory?.title?.text ?? '');
  if (catTitleText && showCategories && !horizontal) {
    ctx.font = catFont.font;
    ctx.fillStyle = catFont.color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    // Trial: the category title sits in the band right below the category
    // labels (and lifts the bottom legend by the same 18 px).
    ctx.fillText(
      catTitleText,
      plot.x + plot.width / 2,
      plot.y + plot.height + 34,
    );
  }
}
