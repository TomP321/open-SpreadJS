import type { JsonRecord } from './types.ts';
import type { AxisScale } from './scale.ts';

export interface PaintSeries {
  name: string;
  values: (number | null)[];
  colorToken: string;
  color: string | null;
  fillToken: string | null;
  lineToken: string | null;
  marker: { shape: number; size: number; fill: string | null } | null;
  smooth: boolean;
  dLbls: JsonRecord | null;
  pointColors: (string | null)[];
  explosion: number;
  valuesFallbackX?: number[];
  /** Bubble sizes (bubble group only). */
  sizes?: (number | null)[];
  /** Scatter series that keep a painted connector line (trial `ln` without `noFill`). */
  hasLine?: boolean;
  /** Raw chartSpace `c:trendline` entries on the series (TASK 92 rendering). */
  trendlines?: JsonRecord[] | null;
  /** Raw chartSpace `c:errBars` entries on the series (TASK 92 rendering). */
  errBars?: JsonRecord[] | null;
  /** Resolved scatter/bubble x-values (else the category index is the domain). */
  dataX?: number[];
}

export interface PaintGroup {
  kind:
    | 'bar'
    | 'line'
    | 'area'
    | 'scatter'
    | 'pie'
    | 'doughnut'
    | 'radar'
    | 'bubble'
    | 'stock'
    | 'other';
  chartType: number;
  stacked: boolean;
  percent: boolean;
  horizontal: boolean;
  gapWidth: number;
  overlap: number;
  holeSize: number;
  firstSliceAng: number;
  series: PaintSeries[];
  categories: (string | number)[];
  axisGroup: number;
}

export interface PaintModel {
  groups: PaintGroup[];
  scale: AxisScale;
  xScale: AxisScale;
  valueAxis: JsonRecord;
  categoryAxis: JsonRecord;
  secondaryScale?: AxisScale;
  secondaryValueAxis?: JsonRecord | null;
  /** Largest bubble size over all series (trial scales bubbles to this). */
  bubbleMax?: number;
}
