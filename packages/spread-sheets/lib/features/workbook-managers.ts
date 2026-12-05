/*
 * Workbook-level managers: sheet tab styles, document properties and the base of
 * the custom theme managers. Behaviour and JSON were read from the official
 * 19.2.5 trial through the public API (`wb.sheetTabStyles.all()`,
 * `wb.docProps.customDocPropsManager.add(…)`, `wb.customTableThemes.add(…)`); no
 * vendor source was inspected.
 *
 * Trial facts encoded here:
 * - `sheetTabStyles.all()` answers a map `{ sheetName: { stateNumber: style } }`,
 *   `{}` when nothing is stored; `all(['Sheet1'])` restricts it to those sheets.
 * - A style added without sheet names is recorded against every sheet that exists
 *   at that moment. `add(state)` without a style object stores nothing.
 * - `remove(state)` without names drops that state from every sheet; `clear()`
 *   drops everything, with or without a sheet-name list (the trial ignores the
 *   argument).
 * - The stored map serialises as the workbook key `sheetTabStylesMap` and only
 *   while it is non-empty. `options.defaultSheetTabStyles` is a separate option
 *   keyed by state *name*.
 * - `docProps.customDocPropsManager.all()` answers `undefined` while the store is
 *   empty; `all(props)` replaces the store with the given list (a missing value
 *   becomes `''`). `add` ignores an empty name or an undefined value, stringifies
 *   other objects, and stores numbers and booleans as themselves. Custom
 *   properties serialise into `docProps.docPropsCustom` with the OOXML shape
 *   `{ fmtid, pid, name, propertyItemChildElement: { 'vt:lpwstr' | 'vt:i4' |
 *   'vt:bool': value } }`; `pid` counts up from 2 for the workbook and is not
 *   renumbered when a property is removed.
 * - `customTableThemes.add('name')` creates an empty theme carrying that name
 *   (built-in themes are not copied), an add of an existing name answers
 *   `undefined` and leaves the stored theme untouched, `get` is case-insensitive,
 *   and the themes serialise as the workbook key `tableStyles`.
 */

export type {
  SheetTabStyle,
  SheetTabStyles,
  SheetNameTabStyleMap,
  CustomDocumentProperty,
  CoreDocProps,
  AppDocProps,
} from './workbook-manager-types.ts';
export { CustomThemeManagerBase } from './custom-theme-manager.ts';
export { SheetTabStyleManager } from './sheet-tab-style-manager.ts';
export { CustomDocPropsManager } from './custom-doc-props-manager.ts';
export { DocProps } from './doc-props.ts';
