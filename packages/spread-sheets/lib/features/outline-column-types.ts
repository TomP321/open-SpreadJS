// Outline column (`GC.Spread.Sheets.OutlineColumn.OutlineColumn`).
//
// Trial semantics (probes f40sc2-outline..f40oc7-combos, .probe/report-item5{b-g}.json):
// - `options(obj)` REPLACES the option set (not merged) and chains (`=== oc`);
//   `options()` answers the current options object (`{}` internally until one
//   is set; the trial wraps them in its private-state object `{_ps:{...}}`).
// - The hierarchy is read from the `textIndent` style of the cells in
//   `options.columnIndex` (viewport). A row's group is the run of following
//   rows whose indent is deeper, ending at the first row with an indent less
//   than or equal to the row's own.
// - Check status (`getCheckStatus`/`setCheckStatus`) answers `null` (all rows)
//   until an options object with `showCheckBox` has appeared; after that the
//   flags persist across option replacements. Setting a row cascades the same
//   status to its whole group; unchecking additionally unchecks every ancestor
//   up the indent chain. One `OutlineColumnCheckStatusChanged` event per call
//   with `{sheet, sheetName, row, col, status}`.
// - Collapsed flags: `setCollapsed(row, true)` marks the row and continues
//   down the first-child chain while each child is itself a group start (its
//   next row is deeper); a child without children is not marked. Visibility
//   hides exactly the row's group descendants; `false` expands. Collapsed
//   state is not serialized. Without a `columnIndex` the setters are no-ops.
// - `sheet.toJSON().outlineColumnOptions` serializes the options fields (in
//   the given order) plus `data: {row: {checked: true}}` for checked rows.
// - `refresh()` answers nothing and keeps all state; the visual checkbox /
//   image / indicator painting is panel-style UI left to the designer module.
export interface IOutlineColumnOptions {
  columnIndex?: number;
  showImage?: boolean;
  images?: string[];
  showCheckBox?: boolean;
  showIndicator?: boolean;
  expandIndicator?: string;
  collapseIndicator?: string;
  maxLevel?: number;
}

export interface StoredOutlineJSON {
  data?: Record<string, { checked?: boolean }>;
  [option: string]: unknown;
}
