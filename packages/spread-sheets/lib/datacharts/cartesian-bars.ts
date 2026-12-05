import type { BoundPlot } from './binding.ts';
import type { Rect, HitRegion } from './paint-types.ts';
import { stackedValues } from './cartesian-stack-values.ts';
import { colorOf } from './paint-style.ts';
import { formatNumber } from './binding.ts';

export function paintStackedBars(
  ctx: CanvasRenderingContext2D,
  bound: BoundPlot,
  plot: Rect,
  horizontal: boolean,
  palette: string[],
  toValue: (value: number) => number,
  sink: { hits: HitRegion[]; title: string; line: string; color: string },
  type: string,
): void {
  const pairs = stackedValues(bound, type);
  const band =
    (horizontal ? plot.height : plot.width) /
    Math.max(1, bound.categories.length);
  // Trial (measured): a stacked bar is 71.5% of the category band.
  const barThickness = band * 0.715;
  bound.series.forEach((s, si) => {
    ctx.fillStyle = colorOf(s, si, palette, -1);
    for (let i = 0; i < bound.categories.length; i++) {
      const [from, to] = [pairs[si]![i * 2], pairs[si]![i * 2 + 1]];
      sink.title = String(bound.categories[i] ?? '');
      sink.line = `${s.name || ''}${s.name ? ': ' : ''}${formatNumber(to - from)}`;
      sink.color = colorOf(s, si, palette, -1);
      drawBarRect(
        ctx,
        plot,
        horizontal,
        i,
        bound.categories.length,
        barThickness,
        0,
        toValue(from),
        toValue(to),
        sink,
      );
    }
  });
}

export function paintGroupedBars(
  ctx: CanvasRenderingContext2D,
  bound: BoundPlot,
  plot: Rect,
  horizontal: boolean,
  palette: string[],
  toValue: (value: number) => number,
  sink: { hits: HitRegion[]; title: string; line: string; color: string },
  baseValue: number,
): void {
  const n = Math.max(1, bound.categories.length);
  const band = (horizontal ? plot.height : plot.width) / n;
  const seriesCount = Math.max(1, bound.series.length);
  // Trial (measured on the axis-format and aggregates crops): a single
  // series bar takes the whole 71.5% group; with several series every one
  // gets an equal sub-slot and fills 90% of it (the rest is the gap).
  const groupWidth = band * 0.715;
  const subSlot = groupWidth / seriesCount;
  const barWidth = seriesCount > 1 ? subSlot * 0.9 : subSlot;
  bound.series.forEach((s, si) => {
    const detailCount = bound.detailKeys
      ? Math.max(...bound.detailKeys.map((k) => k.length), 1)
      : 1;
    const slots = seriesCount * detailCount;
    const slotWidth = detailCount > 1 ? groupWidth / slots : subSlot;
    const slotBar = detailCount > 1 ? slotWidth * 0.9 : barWidth;
    for (let i = 0; i < n; i++) {
      const keys = detailCount > 1 ? (bound.detailKeys![i] ?? []) : [''];
      for (let k = 0; k < Math.max(1, keys.length); k++) {
        const value =
          detailCount > 1 ? (s.subs?.[i]?.[k] ?? 0) : s.points[i]?.value;
        if (value === undefined) continue;
        const colorIndex = s.pointColorIndices
          ? (s.pointColorIndices[i] ?? 0)
          : -1;
        ctx.fillStyle = colorOf(s, si, palette, colorIndex);
        if (bound.lowerValues) {
          // Trial lays range bars from the zero baseline to the upper value.
          const fromRatio = toValue(baseValue);
          sink.title = String(bound.categories[i] ?? '');
          sink.line = `${s.name || ''}${s.name ? ': ' : ''}${formatNumber(value)}`;
          sink.color = colorOf(s, si, palette, colorIndex);
          drawBarRect(
            ctx,
            plot,
            horizontal,
            i,
            n,
            groupWidth,
            0,
            fromRatio,
            toValue(value),
            sink,
          );
          continue;
        }
        const slotIndex = detailCount > 1 ? si * detailCount + k : si;
        const centreOffset = (slotIndex - (slots - 1) / 2) * slotWidth;
        sink.title = String(bound.categories[i] ?? '');
        sink.line = `${s.name || ''}${s.name ? ': ' : ''}${formatNumber(value)}`;
        sink.color = colorOf(s, si, palette, colorIndex);
        drawBarRect(
          ctx,
          plot,
          horizontal,
          i,
          n,
          slotBar,
          centreOffset / band,
          toValue(Math.min(baseValue, value)),
          toValue(Math.max(baseValue, value)),
          sink,
        );
      }
    }
  });
}

function drawBarRect(
  ctx: CanvasRenderingContext2D,
  plot: Rect,
  horizontal: boolean,
  categoryIndex: number,
  categories: number,
  thickness: number,
  offset: number,
  fromRatio: number,
  toRatio: number,
  sink?: { hits: HitRegion[]; title: string; line: string; color: string },
): void {
  const band = (horizontal ? plot.height : plot.width) / categories;
  // Horizontal bars lay the first category at the bottom (trial).
  const slot = horizontal ? categories - 1 - categoryIndex : categoryIndex;
  const center = (horizontal ? plot.y : plot.x) + (slot + 0.5 + offset) * band;
  const a = horizontal
    ? plot.x + fromRatio * plot.width
    : plot.y + plot.height - Math.max(fromRatio, toRatio) * plot.height;
  const length = Math.max(
    1,
    Math.abs(toRatio - fromRatio) * (horizontal ? plot.width : plot.height),
  );
  if (horizontal) ctx.fillRect(a, center - thickness / 2, length, thickness);
  else ctx.fillRect(center - thickness / 2, a, thickness, length);
  if (sink) {
    const r = horizontal
      ? { x: a, y: center - thickness / 2, width: length, height: thickness }
      : { x: center - thickness / 2, y: a, width: thickness, height: length };
    sink.hits.push({
      ...r,
      title: sink.title,
      lines: [sink.line],
      color: sink.color,
    });
  }
}
