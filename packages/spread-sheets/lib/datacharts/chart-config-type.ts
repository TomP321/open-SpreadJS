import { GC as ApiEnums } from '../generated/enums.ts';
import type { DataChartType } from './types.ts';

const DataChartTypeValues = ApiEnums.Spread.Sheets.DataCharts.DataChartType as unknown as Record<string, string>;

/** Accept enum keys ('column'), enum values ('Column') or junk (→ Column). */
export function resolveType(type: unknown): DataChartType {
    const text = String(type ?? '');
    const direct = DataChartTypeValues[text as keyof typeof DataChartTypeValues];
    if (direct) return direct as DataChartType;
    const byValue = Object.values(DataChartTypeValues).find(value => String(value).toLowerCase() === text.toLowerCase());
    return (byValue ?? DataChartTypeValues.column) as DataChartType;
}

export function resolveConfigType(type: unknown): DataChartType {
    return resolveType(type);
}
