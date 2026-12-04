// Data ranges (`GC.Spread.Sheets.DataRange.DataRangeManager` / `DataRange`).
//
// Trial semantics (probes f40sc2..f40sc5, f40dr1b, f40dr3, .probe/report-item5{c-g}.json):
// - `sheet.dataRanges` is a manager keyed by the name given to `add()`.
//   `DataRange.name('new')` renames the handle's display name only — `get()`
//   and `remove()` still take the original key, `all()` reports the new name.
// - Values: every read of a cell inside the range answers the provider's
//   `getValue(relativeRow, relativeColumn)` (coordinates relative to the range
//   origin); a `undefined` provider answer falls through to the sheet model.
//   A direct `sheet.setValue` inside the range is dropped: the model keeps its
//   value and the provider `setValue` hook is not reached (f40dr1b recorded no
//   `s` calls and the cell still reads back the provider value).
// - `range()` answers a `GC.Spread.Sheets.Range` instance; the setter accepts
//   a `Range` or a plain `{row,col,rowCount,colCount}` object and answers
//   nothing. `name(value)` answers the new name string; `repaint()` re-reads
//   the provider and answers nothing.
// - `options` is an own property normalized to `{ sticky: { top: 0 } }`.
// - `sheet.toJSON().dataRanges` serializes `[{name, range, dataProvider:
//   provider.toJSON(), options}]` (the trial crashes when the provider has no
//   `toJSON` — we serialize what the provider gives and stay loadable).
export type { IDataProvider, IDataRangeOptions } from './data-range-types.ts';
export { DataRange } from './data-range.ts';
export { DataRangeManager } from './data-range-manager.ts';
