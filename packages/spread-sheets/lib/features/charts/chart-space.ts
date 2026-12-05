/**
 * Builds the canonical chartSpace JSON model for a new chart and (re)builds
 * the series references when the data range or orientation changes.
 * Reference layout rules were measured from the trial: orientation 0 (default)
 * makes every data row one series with the header row as categories;
 * orientation 1 makes every data column one series with the header column as
 * categories. Scatter binds xVal/yVal instead of cat/val.
 */
import {} from '../../colors.ts';

export type { BuildInput } from './chart-space-input.ts';
export type { HeaderEdges } from './chart-space-headers.ts';
export {
  cellIsText,
  headerEdgesOf,
  autoOrientation,
} from './chart-space-headers.ts';
export { buildChartSpace } from './chart-space-build.ts';
export { rebuildRefs } from './chart-space-rebuild.ts';
export { refsFor } from './chart-space-refs.ts';
export { buildSeries } from './chart-space-series.ts';
