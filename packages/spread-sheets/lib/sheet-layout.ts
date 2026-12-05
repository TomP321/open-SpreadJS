/**
 * Row/column geometry of `Worksheet`: per-index dimensions, axis
 * metadata, merged spans, frozen panes and the browser-measured auto-fit.
 * Bodies moved out of `worksheet.ts` unchanged (`this` renamed to the
 * `sheet` parameter); the class keeps thin delegating methods.
 */
export {
  setDimension,
  axisMetadata,
  setAxisMetadata,
} from './sheet-layout/dimensions.ts';
export { addSpan, removeSpan } from './sheet-layout/spans.ts';
export {
  frozenRowCount,
  frozenColumnCount,
  frozenTrailingRowCount,
  frozenTrailingColumnCount,
} from './sheet-layout/frozen-panes.ts';
export {
  autoFitRow,
  autoFitColumn,
  measureContext,
} from './sheet-layout/auto-fit.ts';
export {
  _setRowVisible,
  _setColumnVisible,
} from './sheet-layout/visibility.ts';
export { _rowCount, _columnCount } from './sheet-layout/dimensions.ts';
export { _outlineGutters, getCellRect } from './sheet-layout/cell-rect.ts';
