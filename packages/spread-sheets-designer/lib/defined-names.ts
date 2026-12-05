/* Named-expression editing through the public workbook/worksheet name APIs. */
export { definedNames } from './defined-names/entries.ts';
export type { DefinedNameEntry } from './defined-names/entries.ts';
export {
  nameFilters,
  nameFilterLabel,
  matchNameFilter,
} from './defined-names/filter.ts';
export { definedNameValue } from './defined-names/value.ts';
export {
  quoteSheetRef,
  validDefinedName,
  validateDefinedName,
  saveDefinedName,
  deleteDefinedName,
} from './defined-names/edit.ts';
