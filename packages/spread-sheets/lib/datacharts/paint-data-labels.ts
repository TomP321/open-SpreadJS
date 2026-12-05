import type { BoundPlot } from './binding.ts';
import type { CartesianFrame } from './paint-types.ts';
import type { IPlotConfigTextOption } from './types.ts';
import { css, font } from './paint-style.ts';
import { isHorizontal, isStack } from './cartesian-extent.ts';
import { stackedValues } from './cartesian-stack-values.ts';
import { applyNumberFormat } from './paint-text.ts';

export function paintDataLabels(
  ctx: CanvasRenderingContext2D,
  bound: BoundPlot,
  frame: CartesianFrame,
  type: string,
  palette: string[],
) {
  const texts = bound.plot.config?.text;
  if (!texts || !texts.length) return;
  const spec: IPlotConfigTextOption = texts[0];
  const styleSpec = spec.textStyle;
  ctx.fillStyle = css(styleSpec?.color, '#555555');
  ctx.font = font(styleSpec, 12);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  const { plot, scale } = frame;
  const span = scale.max - scale.min || 1;
  const horizontal = isHorizontal(type);
  const n = Math.max(1, bound.categories.length);
  const stacked = isStack(type);
  const pairs = stacked ? stackedValues(bound, type) : null;
  bound.series.forEach((s, si) => {
    for (let i = 0; i < n; i++) {
      const point = s.points[i];
      if (!point) continue;
      const top = pairs ? pairs[si]![i * 2 + 1] : point.value;
      const ratio = (top - scale.min) / span;
      const band = (horizontal ? plot.height : plot.width) / n;
      const center = (i + 0.5) * band;
      const text = spec.format
        ? applyNumberFormat(point.value, spec.format, ctx)
        : applyNumberFormat(point.value, undefined, ctx);
      if (horizontal)
        ctx.fillText(
          text,
          plot.x + ratio * plot.width + 14,
          plot.y + center + 4,
        );
      else
        ctx.fillText(
          text,
          plot.x + center,
          plot.y + plot.height - ratio * plot.height - 2,
        );
    }
  });
  void palette;
}
