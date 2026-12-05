import { DEFAULT_PALETTE } from './data-chart.ts';
import type { BoundPlot } from './binding.ts';
import type { Rect } from './paint-types.ts';

export function angularTextAlign(angle: number): CanvasTextAlign {
  if (Math.abs(Math.cos(angle)) < 0.3) return 'center';
  return Math.cos(angle) > 0 ? 'left' : 'right';
}

export function colorAt(palette: string[], index: number): string {
  return (
    palette[index % palette.length] ??
    DEFAULT_PALETTE[index % DEFAULT_PALETTE.length]
  );
}

export function sliceValues(bound: BoundPlot): number[] {
  const series = bound.series;
  if (!series.length) return [];
  if (series.length === 1)
    return series[0]!.points.map((p) => Math.max(0, p.value));
  // Multiple series: sum per category (the trial collapses the values).
  const n = bound.categories.length || series[0]!.points.length;
  const totals = new Array(Math.max(1, n)).fill(0);
  for (const s of series)
    s.points.forEach((p, i) => {
      totals[i] += Math.max(0, p.value);
    });
  return totals;
}

export function sliceLabels(bound: BoundPlot): string[] {
  return bound.categories.length
    ? bound.categories
    : bound.series.map((s) => s.name);
}

export function sliceColors(
  bound: BoundPlot,
  palette: string[],
  count: number,
): string[] {
  const first = bound.series[0];
  const indices = first?.pointColorIndices;
  const out: string[] = [];
  for (let i = 0; i < count; i++)
    out.push(colorAt(palette, indices ? (indices[i] ?? i) : i));
  return out;
}

/**
 * Circular-family geometry, measured on the 468x308 comparison crops. Real
 * pies/donuts/rose/rings (no header band) follow the s-scaled ladder (v23
 * crops); a header-bearing blank pie sits centred over the remaining height
 * with the full width minus the legend (blank-pie crop: centre (202, 174.5)
 * R ~97 in crop pixels).
 */
export function polarRect(
  area: Rect,
  type: string,
  legendReserve: number,
): { cx: number; cy: number; radius: number } {
  const pieLike = /^(pie|donut)$/i.test(type);
  const half = Math.min(area.width, area.height) / 2;
  if (pieLike && area.y > 0) {
    // Measured (crop chords): disc centre (205, 175.5), R ~86 — canvas
    // (201, 171.5) r 86: left 6 px, inset 35, dy -7.
    const left = area.x + 6;
    const right = area.x + area.width - legendReserve;
    return {
      cx: (left + right) / 2,
      cy: area.y + half - 7,
      radius: Math.max(8, half - 35),
    };
  }
  const s = Math.min(area.width, area.height) / 308;
  const left = area.x + 68 * s;
  const right = area.x + area.width - legendReserve;
  let inset: number;
  switch (true) {
    case pieLike:
      inset = 42;
      break;
    case /^sunburst$/i.test(type):
      inset = 43;
      break;
    case /^rose$/i.test(type):
      inset = 30;
      break;
    default:
      inset = 27;
  }
  const dy = /^rose$/i.test(type) ? 0 : -2;
  return {
    cx: (left + right) / 2,
    cy: area.y + half + dy * s,
    radius: Math.max(8, half - inset * s),
  };
}
