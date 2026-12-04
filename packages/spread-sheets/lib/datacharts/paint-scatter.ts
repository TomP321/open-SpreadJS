import type { DataChart } from './data-chart.ts';
import { asRecord } from '../object-access.ts';
import type { BoundPlot } from './binding.ts';
import type { Rect, PlotStyle } from './paint-types.ts';
import type { IDataChartConfig } from './types.ts';
import { paintScatterMarks } from './paint-scatter-marks.ts';

export function paintScatter(chart: DataChart, ctx: CanvasRenderingContext2D, bound: BoundPlot, area: Rect, type: string, palette: string[], style: PlotStyle, _config: IDataChartConfig) {
    // Both value fields act as numeric x/y channels; the trial draws dots.
    const values = bound.plot.encodings?.values ?? [];
    const rows = asRecord(bound).rawRows;
    void rows;
    const series = bound.series[0];
    if (!series || !values.length) return;
    const xs = bound.xs ?? [];
    const ys = series.points.map(p => p.value);
    const sizes = (bound.plot.encodings?.size && bound.sizeValues) || [];
    paintScatterMarks(ctx, bound, area, type, palette, style, xs, ys, sizes);
    void chart;
}

// -------------------------------------------------------------- legend/labels
