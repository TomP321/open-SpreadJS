import type { IDataChartConfig, IPlotOption } from './types.ts';
import { clone } from './chart-default-config.ts';
import { resolveConfigType } from './chart-config-type.ts';
import type { DataChart } from './data-chart.ts';
import { datachartState } from './datachart-state.ts';

export function setDataChartConfig(receiver: DataChart, config: IDataChartConfig, inferMissingEncodings: boolean): void {
    const state = datachartState(receiver);
    const input = clone(config ?? {});
    if (!Array.isArray(input.plots)) throw new TypeError('DataChart config: plots must be an array.');
    const plots: IPlotOption[] = input.plots;
    for (const plot of plots) plot.type = resolveConfigType(plot.type);
    if (inferMissingEncodings) {
        for (const plot of plots) {
            const enc = plot.encodings;
            if (enc && (enc.values?.length ?? 0) && !enc.color) enc.color = { field: 'VALUE_NAMES' };
        }
    }
    // Build the config in serialization key order: plots is assigned immediately below.
    const next = {} as IDataChartConfig;
    if (input.tableName !== undefined) next.tableName = input.tableName;
    next.plots = plots;
    next.config = input.config ?? {};
    state._config = next;
    state._paintFingerprint = '';
    state._changed();
}
