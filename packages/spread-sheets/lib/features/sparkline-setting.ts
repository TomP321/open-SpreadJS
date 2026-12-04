import type { JsonRecord } from '../serialization.ts';
export type SparklineOptions = Record<string, string | number | boolean>;
/** The trial's visible `SparklineSetting` options (22 keys, measured through the formula
 * sparkline records). The classic `SparklineSetting` adds the group axis extent on top — the
 * trial keeps `groupMaxValue`/`groupMinValue` as `±Number.MAX_VALUE` sentinels and always
 * writes them to the setting JSON. */
export const sparklineDefaults: SparklineOptions = {
  axisColor: 'black', firstMarkerColor: '#95b3d7', highMarkerColor: 'Blue', lastMarkerColor: '#95b3d7', lowMarkerColor: 'Blue',
  markersColor: '#244062', negativeColor: 'Brown', seriesColor: '#244062', displayEmptyCellsAs: 0, rightToLeft: false,
  displayHidden: false, displayXAxis: false, showFirst: false, showHigh: false, showLast: false, showLow: false,
  showNegative: false, showMarkers: false, manualMax: 0, manualMin: 0, maxAxisType: 0, minAxisType: 0, lineWeight: 1,
};
export const sparklineGroupExtent: SparklineOptions = { groupMaxValue: -Number.MAX_VALUE, groupMinValue: Number.MAX_VALUE };
export class SparklineSetting {
  options: SparklineOptions;
  constructor(setting: SparklineOptions = {}) { this.options = { ...sparklineDefaults, ...sparklineGroupExtent, ...setting }; }
  clone(): SparklineSetting { return new SparklineSetting({ ...this.options }); }
  toJSON(): JsonRecord { return Object.fromEntries(Object.entries(this.options).filter(([key, value]) => key.startsWith('group') || value !== sparklineDefaults[key])); }
  fromJSON(json: object): void { this.options = { ...sparklineDefaults, ...json }; }
}
