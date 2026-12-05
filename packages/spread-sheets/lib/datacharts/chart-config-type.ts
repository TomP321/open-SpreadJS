import { GC as ApiEnums } from '../generated/enums.ts';
import type { DataChartType } from './types.ts';

// The generated enum has a closed set of keys, but lookup accepts arbitrary input strings.
const DataChartTypeValues = ApiEnums.Spread.Sheets.DataCharts
  .DataChartType as Record<string, DataChartType>;

/** Accept enum keys ('column'), enum values ('Column') or junk (→ Column). */
export function resolveType(type: unknown): DataChartType {
  const text = String(type ?? '');
  const direct = DataChartTypeValues[text];
  if (direct) return direct;
  const byValue = Object.values(DataChartTypeValues).find(
    (value) => String(value).toLowerCase() === text.toLowerCase(),
  );
  return byValue ?? DataChartTypeValues.column;
}

export function resolveConfigType(type: unknown): DataChartType {
  return resolveType(type);
}
