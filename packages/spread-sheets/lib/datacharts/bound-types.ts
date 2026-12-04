import type { IPlotOption } from './types.ts';

export type Row = Record<string, unknown>;

/** One aggregated number on the plot (one category × one series). */
export interface BoundPoint {
    /** Raw numeric value before stacking/percentage layout. */
    value: number;
    /** Row count aggregated into the point (for tooltips/averages). */
    count: number;
    /** Row of the group, when available (colour-key resolution). */
    sampleRow?: Row;
}

export interface BoundSeries {
    /** Legend label (value field display name or colour/series value). */
    name: string;
    points: BoundPoint[];
    /** Palette index for the whole series (clustered/stacked/VALUE_NAMES). */
    seriesColorIndex: number;
    /** Per-point palette indices (colour encoding on non-stacked plots). */
    pointColorIndices?: number[];
    /** Details subdivision values, indexed [category][detail-key slot]. */
    subs?: number[][];
}

export interface BoundPlot {
    plot: IPlotOption;
    categories: string[];
    series: BoundSeries[];
    /** Legend entries (unique colour keys or series names); empty = hidden. */
    legend: string[];
    /** True when each values[] entry is its own series (VALUE_NAMES / none). */
    splitByValues: boolean;
    /**
     * `encodings.details` subdivision keys per category (trial: the details
     * field splits the category band into sub-bars, one per detail value, in
     * row order — measured on the tooltip-details crop; no legend is added).
     */
    detailKeys?: string[][];
    /** Scatter/bubble: numeric x per point (aligned with series[0].points). */
    xs?: number[];
    /** Bubble: size channel values per point. */
    sizeValues?: number[];
    /** Range plots: lower bound per category (series[0].pointLower). */
    lowerValues?: number[];
    /** Stock plots: open/close per category (high/low use value/extra). */
    stock?: { open: number[]; high: number[]; low: number[]; close: number[] };
    /** Treemap/sunburst hierarchy: per-category child keys (labelled slices). */
    hierarchy?: Map<string, Map<string, number>>;
    /** Error message when binding failed (table missing, bad field, ...). */
    error?: string;
}

export type RowList = Row[];
