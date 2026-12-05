import type { BoundPlot } from './binding.ts';

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ChartModel {
  plots: BoundPlot[];
  hierarchy?: Map<string, Map<string, number>>;
}

/** One hoverable mark in surface coordinates (owned by paint.ts, read by DataChart). */
export interface HitRegion {
  x: number;
  y: number;
  width: number;
  height: number;
  title: string;
  lines: string[];
  color: string;
}

export interface PlotStyle {
  gridColor: string;
  axisColor: string;
  labelColor: string;
  labelFont: string;
}

export interface CartesianFrame {
  plot: Rect;
  scale: { min: number; max: number; ticks: number[] };
  style: PlotStyle;
  axisFormat?: string;
}
