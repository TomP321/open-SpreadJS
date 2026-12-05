/** Category rows of the trial's left list, in its order. */
export const CHART_TYPE_CATEGORIES = [
  'Column',
  'Line',
  'Pie',
  'Bar',
  'Area',
  'X Y(Scatter)',
  'Stock',
  'Radar',
  'Sunburst',
  'TreeMap',
  'Funnel',
  'Waterfall',
  'Combo',
];

/** Tile kinds the small preview painter knows (own vector art per kind). */
export type ChartTileKind =
  | 'column'
  | 'columnStacked'
  | 'bar'
  | 'line'
  | 'lineStacked'
  | 'area'
  | 'areaStacked'
  | 'pie'
  | 'doughnut'
  | 'scatter'
  | 'scatterLines'
  | 'comboColumnLine'
  | 'comboColumnLineAxis'
  | 'comboAreaColumn'
  | 'comboCustom'
  | 'radar'
  | 'treemap';

/** One dialog tile: its caption, the public `ChartType` name it applies, and its art. */
export interface ChartTile {
  label: string;
  /** The `Charts.ChartType` member name (single-type change). */
  typeName?: string;
  kind: ChartTileKind;
  /** Combo preset: the two plot groups (see `COMBO_CHART_PLAN` in commands/insert.ts). */
  plan?: { first: string; second: string; axisGroup: number };
  /** The Custom Combination tile: shows the per-series editor. */
  custom?: boolean;
}

/** Tiles per category (the trial's set, filtered to the types our engine draws). */
export const CHART_TYPE_TILES: Record<string, ChartTile[]> = {
  Column: [
    { label: 'Clustered Column', typeName: 'columnClustered', kind: 'column' },
    {
      label: 'Stacked Column',
      typeName: 'columnStacked',
      kind: 'columnStacked',
    },
    {
      label: '100% Stacked Column',
      typeName: 'columnStacked100',
      kind: 'columnStacked',
    },
  ],
  Line: [
    { label: 'Line', typeName: 'line', kind: 'line' },
    { label: 'Stacked Line', typeName: 'lineStacked', kind: 'lineStacked' },
    { label: 'Line with Markers', typeName: 'lineMarkers', kind: 'line' },
  ],
  Pie: [
    { label: 'Pie', typeName: 'pie', kind: 'pie' },
    { label: 'Doughnut', typeName: 'doughnut', kind: 'doughnut' },
  ],
  Bar: [
    { label: 'Clustered Bar', typeName: 'barClustered', kind: 'bar' },
    { label: 'Stacked Bar', typeName: 'barStacked', kind: 'bar' },
    { label: '100% Stacked Bar', typeName: 'barStacked100', kind: 'bar' },
  ],
  Area: [
    { label: 'Area', typeName: 'area', kind: 'area' },
    { label: 'Stacked Area', typeName: 'areaStacked', kind: 'areaStacked' },
    {
      label: '100% Stacked Area',
      typeName: 'areaStacked100',
      kind: 'areaStacked',
    },
  ],
  'X Y(Scatter)': [
    { label: 'Scatter', typeName: 'xyScatter', kind: 'scatter' },
    {
      label: 'Scatter with Straight Lines',
      typeName: 'xyScatterLines',
      kind: 'scatterLines',
    },
    {
      label: 'Scatter with Smooth Lines',
      typeName: 'xyScatterSmooth',
      kind: 'scatterLines',
    },
  ],
  Stock: [{ label: 'High-Low-Close', typeName: 'stockHLC', kind: 'line' }],
  Radar: [
    { label: 'Radar', typeName: 'radar', kind: 'line' },
    { label: 'Filled Radar', typeName: 'radarFilled', kind: 'area' },
  ],
  Sunburst: [{ label: 'Sunburst', typeName: 'sunburst', kind: 'doughnut' }],
  TreeMap: [{ label: 'TreeMap', typeName: 'treemap', kind: 'column' }],
  Funnel: [{ label: 'Funnel', typeName: 'funnel', kind: 'bar' }],
  Waterfall: [
    { label: 'Waterfall', typeName: 'waterfall', kind: 'columnStacked' },
  ],
  Combo: [
    {
      label: 'Clustered Column - Line',
      kind: 'comboColumnLine',
      plan: { first: 'columnClustered', second: 'line', axisGroup: 0 },
    },
    {
      label: 'Clustered Column - Line On Secondary Axis',
      kind: 'comboColumnLineAxis',
      plan: { first: 'columnClustered', second: 'lineMarkers', axisGroup: 1 },
    },
    {
      label: 'Stacked Area - Clustered Column',
      kind: 'comboAreaColumn',
      plan: { first: 'areaStacked', second: 'columnClustered', axisGroup: 0 },
    },
    { label: 'Custom Combination', kind: 'comboCustom', custom: true },
  ],
};
