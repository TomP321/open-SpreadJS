import type { DataChartType } from './type-enums.ts';
import type { IPlotEncodingsOption } from './type-encodings.ts';
import type { IPlotConfigOption } from './type-plot-options.ts';
import type { IConfigOption } from './type-layout.ts';

export interface IPlotOption {
    type: DataChartType;
    name?: string;
    encodings?: IPlotEncodingsOption;
    config?: IPlotConfigOption;
}

export interface IDataChartConfig {
    plots: IPlotOption[];
    config?: IConfigOption;
    tableName?: string;
}

/** Loose JSON record for reading serialised trial shapes (@internal). */
export type JsonAny = Record<string, unknown>;
