import { CHART_TYPE_TILES } from './chart-type-catalog.ts';

/** The per-series chart-type options of the Custom Combination editor (TASK 109
 *  re-measured on the trial insert dialog: the trial's flyout groups the whole
 *  Column/Bar/Line(+markers)/Area/Scatter family, so the list covers every value a
 *  preset can seed — e.g. "Line with Markers" for the secondary-axis preset.) */
export const SERIES_CHART_TYPES: { label: string; typeName: string }[] = [
  { label: 'Clustered Column', typeName: 'columnClustered' },
  { label: 'Stacked Column', typeName: 'columnStacked' },
  { label: '100% Stacked Column', typeName: 'columnStacked100' },
  { label: 'Clustered Bar', typeName: 'barClustered' },
  { label: 'Stacked Bar', typeName: 'barStacked' },
  { label: '100% Stacked Bar', typeName: 'barStacked100' },
  { label: 'Line', typeName: 'line' },
  { label: 'Stacked Line', typeName: 'lineStacked' },
  { label: '100% Stacked Line', typeName: 'lineStacked100' },
  { label: 'Line with Markers', typeName: 'lineMarkers' },
  { label: 'Stacked Line with Markers', typeName: 'lineMarkersStacked' },
  {
    label: '100% Stacked Line with Markers',
    typeName: 'lineMarkersStacked100',
  },
  { label: 'Area', typeName: 'area' },
  { label: 'Stacked Area', typeName: 'areaStacked' },
  { label: '100% Stacked Area', typeName: 'areaStacked100' },
  { label: 'Scatter', typeName: 'xyScatter' },
  { label: 'Scatter with Straight Lines', typeName: 'xyScatterLines' },
  { label: 'Scatter with Smooth Lines', typeName: 'xyScatterSmooth' },
];

/** One series row of the Custom Combination editor. */
export interface ChartSeriesPlan {
  name: string;
  xValues?: string;
  yValues?: string;
  chartType: number;
  axisGroup: number;
}

/** TASK 109: the trial's insert-dialog Combo behaviour — every preset tile seeds the
 *  per-series plan table (first two series in the preset's first group, the rest in the
 *  second), the last clicked preset is kept when the user moves to "Custom Combination",
 *  and dropdown/checkbox edits win over the seed. Shared between the dialog body (display)
 *  and the command layer (commit) so both compute the same plan. */
export interface ComboPlanSeed {
  first: string;
  second: string;
  axisGroup: number;
}

export function comboSeriesRows(
  category: string,
  tileIndex: number,
  series: ChartSeriesPlan[],
  data: Record<string, unknown>,
  typeValue: (typeName: string) => number,
): ChartSeriesPlan[] {
  if (category !== 'Combo') return series;
  const tiles = CHART_TYPE_TILES.Combo ?? [];
  // The selected combo preset is stored under a dynamic template path in DialogData.
  const seed =
    (data.comboBase as ComboPlanSeed | undefined) ?? tiles[tileIndex]?.plan;
  // The editor maintains the per-series override tables under indexed DialogData paths.
  const types = (data.seriesType ?? {}) as Record<string, unknown>;
  const axes = (data.seriesAxis ?? {}) as Record<string, unknown>;
  return series.map((row, index) => {
    let chartType = row.chartType;
    let axisGroup = row.axisGroup;
    if (seed) {
      chartType = index < 2 ? typeValue(seed.first) : typeValue(seed.second);
      axisGroup = index < 2 ? 0 : seed.axisGroup;
    }
    const typeOverride = types[index];
    if (typeof typeOverride === 'string') chartType = typeValue(typeOverride);
    const axisOverride = axes[index];
    if (typeof axisOverride === 'number') axisGroup = axisOverride;
    return { ...row, chartType, axisGroup };
  });
}
