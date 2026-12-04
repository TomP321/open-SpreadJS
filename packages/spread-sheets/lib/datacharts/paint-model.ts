import type { DataChart } from './data-chart.ts';
import type { Row } from './binding.ts';
import type { DataChartType } from './types.ts';
import type { ChartModel } from './paint-types.ts';
import { bindPlot, bindHierarchy } from './binding.ts';

export function buildChartModel(chart: DataChart, rows: Row[] | null): ChartModel {
    const config = chart._liveConfig();
    const plots = (config.plots ?? []).map(plot => {
        const bound = bindPlot(plot, rows ?? []);
        if (/^(treemap|sunburst)$/i.test(String(plot.type))) bound.hierarchy = bindHierarchy(plot, rows ?? []);
        return bound;
    });
    // Literal matches the serialized chart-type enum value.
    if (!plots.length) plots.push(bindPlot({ type: 'Column' as DataChartType }, []));
    return { plots };
}
