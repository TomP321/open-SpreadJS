/*
 * Dialog bodies for Home > Find & Select > Go To / Go To Special and
 * Home > Fill > Series, measured against the running v19 trial (black box).
 *
 * Go To: a `Go to:` list of the workbook's defined names (workbook scope
 * first, then sheet scope) and a `Reference:` editor; picking a list item
 * writes the name into the editor, OK selects the range.
 * Go To Special: the trial's `Select` group — Notes / Constants / Formulas
 * (with the Numbers, Text, Logicals, Errors sub-checkboxes), Blanks, Current
 * region, Current array, Objects, Row differences, Column differences,
 * Precedents / Dependents (with Direct only / All levels), Last cell,
 * Visible cells only, Conditional formats and Data validation (with
 * All / Same). OK selects the matching cells inside the current selection
 * (the whole sheet while a single cell is active) or reports
 * `No cells were found.`.
 * Series: `Series in` Rows/Columns, `Type` Linear/Growth/Date/AutoFill, the
 * `Date unit` group (Day/Weekday/Month/Year), the Trend checkbox and the
 * Step/Stop editors; OK fills the selection through the core's
 * `Worksheet.fillAuto`.
 */
export { SpecialRadio } from './SpecialRadio.tsx';
export { GoToSpecialBody } from './GoToSpecialBody.tsx';
export type { SheetSelectionResult } from './special-selection-ranges.ts';
export { specialScope } from './special-selection-ranges.ts';
export { isDefinedNameToken } from './reference-parser.ts';
export { parseReference } from './reference-parser.ts';
export { resolveReference } from './resolve-reference.ts';
export { gotoNameItems } from './resolve-reference.ts';
export { applySelection } from './apply-goto-selection.ts';
export type { GoToSpecialData } from './go-to-special-data.ts';
export { goToSpecialOptions } from './go-to-special-data.ts';
export { computeSpecialSelection } from './compute-special-selection.ts';
export { GoToBody } from './GoToBody.tsx';
export type { SeriesFillOptions } from './series-fill.ts';
export { applySeriesFill } from './series-fill.ts';
export { SeriesBody } from './SeriesBody.tsx';
export { parseNameBoxEntry } from './name-box-entry.ts';
