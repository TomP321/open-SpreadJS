import type { BoundPlot } from './binding.ts';
import type { Rect, PlotStyle } from './paint-types.ts';
import {
  sliceValues,
  sliceLabels,
  sliceColors,
  colorAt,
  polarRect,
} from './polar-layout.ts';
import { legendMaxWidth } from './paint-legend.ts';
import { paintPie } from './polar-pie.ts';
import { paintRoseRadial } from './polar-rose.ts';
import { paintSunburst } from './polar-sunburst.ts';
import { paintPolarRings } from './polar-rings.ts';

export function paintPolar(
  chart: unknown,
  ctx: CanvasRenderingContext2D,
  bound: BoundPlot,
  area: Rect,
  type: string,
  palette: string[],
  style: PlotStyle,
): void {
  const values = sliceValues(bound);
  const labels = sliceLabels(bound);
  const colors = sliceColors(bound, palette, values.length);
  const config = bound.plot.config ?? {};
  const radial = /radialStacked/i.test(type);
  const rose = /^rose$/i.test(type);
  const ringFamily =
    /^(polarCoordinatesBar|polarCoordinatesStackedBar|radialStackedBar)$/i.test(
      type,
    );
  // Legend per family (measured): the rose lists the categories (one colour each);
  // pie/donut list their slices; the ring families have no legend.
  const pieLike = /^(pie|donut)$/i.test(type);
  let legend: string[];
  switch (true) {
    case rose:
      legend = labels.filter((label) => String(label ?? '').length);
      break;
    case pieLike && bound.series.length < 2:
      legend = bound.legend.slice(0, 1);
      break;
    case pieLike && bound.series.length > 1:
      legend = bound.legend.slice();
      break;
    default:
      legend = [];
  }
  const legendColors = rose
    ? colors
    : [colorAt(palette, bound.series[0]?.pointColorIndices?.[0] ?? 0)];
  const reserve = legend.length
    ? Math.max(64, legendMaxWidth(ctx, legend, style) + 48)
    : 0;
  const { cx, cy, radius: outerR } = polarRect(area, type, reserve);
  void legendColors;
  // Pie family: slices per values[] series (not per category), like columns.
  const seriesSlices = bound.series.map((s, si) => ({
    value: Math.max(
      0,
      s.points.reduce((acc, p) => acc + p.value, 0),
    ),
    name: s.name,
    color: colorAt(
      palette,
      s.pointColorIndices ? (s.pointColorIndices[0] ?? si) : si,
    ),
  }));
  if (/^(pie|donut)$/i.test(type)) {
    paintPie(
      ctx,
      bound,
      area,
      palette,
      style,
      cx,
      cy,
      outerR,
      legend,
      reserve,
      type,
      config,
      seriesSlices,
    );
    void labels;
    void colors;
    void values;
    void radial;
    void rose;
    void ringFamily;
    return;
  }
  if (rose || radial) {
    paintRoseRadial(
      ctx,
      bound,
      area,
      palette,
      style,
      cx,
      cy,
      outerR,
      legend,
      reserve,
      rose,
      radial,
      values,
      colors,
    );
    void labels;
    return;
  }
  if (/^sunburst$/i.test(type)) {
    paintSunburst(ctx, bound, palette, cx, cy, outerR, seriesSlices);
    void labels;
    void colors;
    void values;
    void radial;
    void rose;
    void ringFamily;
    return;
  }
  paintPolarRings(ctx, bound, palette, style, cx, cy, outerR);

  void labels;
  void colors;
  void values;
  void radial;
  void rose;
  void ringFamily;
}
