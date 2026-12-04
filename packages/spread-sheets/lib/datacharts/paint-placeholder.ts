import type { DataChartType, IPlotEncodingsOption } from './types.ts';
import type { ChartModel } from './paint-types.ts';
import type { BoundPlot } from './binding.ts';

/** Fixed sample series shown before any data binding (trial placeholder).
 *  The trial keeps a different placeholder per plot family (measured on the
 *  blank-pie / blank-line / bare-default crops). */
const BLANK_COLUMNAR: { cats: string[]; series: Array<[string, number[]]> } = {
    cats: ['C1', 'C2', 'C3', 'C4'],
    series: [
        ['a', [45, 84, 90, 71]],
        ['b', [86, 70, 64, 54]],
        ['c', [95, 54, 83, 37]],
    ],
};
const BLANK_LINEAR: { cats: string[]; series: Array<[string, number[]]> } = {
    cats: ['C1', 'C2', 'C3', 'C4', 'C5', 'C6'],
    series: [
        ['a', [70, 19, 29, 26, 46, 58]],
        ['b', [40, 34, 46, 60, 54, 30]],
        ['c', [51, 54, 80, 93, 84, 79]],
    ],
};
// Percentages 31.25/24.11/19.64/14.29/10.71 (= 35,27,22,16,12 over 112).
const BLANK_PIE: Array<[string, number]> = [['a', 35], ['b', 27], ['c', 22], ['d', 16], ['e', 12]];

export function blankFamily(type: string): 'pie' | 'linear' | 'columnar' {
    if (/^(pie|donut|rose)$/i.test(type)) return 'pie';
    if (/^(line|area|rangeArea|radar|filledRadar|scatter|bubble)$/i.test(type)) return 'linear';
    return 'columnar';
}

/** The blank sample placeholder for the given plot type. */
export function blankModel(type = 'Column'): ChartModel {
    const family = blankFamily(String(type ?? 'Column'));
    if (family === 'pie') {
        const series = BLANK_PIE.map(([name, value], index) => ({
            name,
            seriesColorIndex: index,
            points: [{ value, count: 1 }],
        }));
        const encodings: IPlotEncodingsOption & { text: unknown[] } = { text: [] };
        const bound: BoundPlot = {
            // Preserve arbitrary requested type text instead of normalizing it to an enum member.
            plot: { type: String(type) as DataChartType, encodings },
            categories: [],
            series,
            legend: series.map(s => s.name),
            splitByValues: true,
        };
        return { plots: [bound] };
    }
    const sample = family === 'linear' ? BLANK_LINEAR : BLANK_COLUMNAR;
    const series = sample.series.map(([name, points], index) => ({
        name,
        seriesColorIndex: index,
        points: points.map(value => ({ value, count: 1 })),
    }));
    const bound: BoundPlot = {
        // Preserve arbitrary requested type text instead of normalizing it to an enum member.
        plot: { type: String(type) as DataChartType, encodings: { values: sample.series.map(([n]) => ({ field: n })) } },
        categories: [...sample.cats],
        series,
        legend: sample.series.map(([n]) => n),
        splitByValues: true,
    };
    return { plots: [bound] };
}
