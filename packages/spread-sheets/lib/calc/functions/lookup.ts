/** Lookup and reference functions. */
import { type DefinedFunction } from './common.ts';
import { LOOKUP_SEARCH_FUNCTIONS } from './lookup-search-functions.ts';
import { LOOKUP_REFERENCE_FUNCTIONS } from './lookup-reference-functions.ts';
import { LOOKUP_ARRAY_FUNCTIONS } from './lookup-array-functions.ts';
import { LOOKUP_SELECTION_FUNCTIONS } from './lookup-selection-functions.ts';

export const LOOKUP_FUNCTIONS: DefinedFunction[] = [
  ...LOOKUP_SEARCH_FUNCTIONS,
  ...LOOKUP_REFERENCE_FUNCTIONS,
  ...LOOKUP_ARRAY_FUNCTIONS,
  ...LOOKUP_SELECTION_FUNCTIONS,
];

export { referenceFromArea } from './lookup-reference.ts';
export { parseAreaText } from './lookup-address.ts';
export { columnIndex } from './lookup-address.ts';
export { columnName } from './lookup-address.ts';
export { lookupCompare } from './lookup-compare.ts';
export { exactMatch } from './lookup-compare.ts';
export type { Worksheet } from '../../worksheet.ts';
export type { CalcError } from '../values.ts';
