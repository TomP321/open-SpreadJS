/** Dynamic array functions (available only when allowDynamicArray is enabled). */
import { type DefinedFunction } from './common.ts';
import { DYNAMIC_SEQUENCE_FUNCTIONS } from './dynamic-sequence-functions.ts';
import { DYNAMIC_SORT_FUNCTIONS } from './dynamic-sort-functions.ts';
import { DYNAMIC_UNIQUE_FUNCTIONS } from './dynamic-unique-functions.ts';
import { DYNAMIC_SLICE_FUNCTIONS } from './dynamic-slice-functions.ts';
import { DYNAMIC_STACK_FUNCTIONS } from './dynamic-stack-functions.ts';
import { DYNAMIC_FLATTEN_FUNCTIONS } from './dynamic-flatten-functions.ts';
import { DYNAMIC_WRAP_FUNCTIONS } from './dynamic-wrap-functions.ts';
import { DYNAMIC_RESIZE_FUNCTIONS } from './dynamic-resize-functions.ts';
import { DYNAMIC_TEXT_FUNCTIONS } from './dynamic-text-functions.ts';
import { DYNAMIC_MAP_FUNCTIONS } from './dynamic-map-functions.ts';
import { DYNAMIC_FOLD_FUNCTIONS } from './dynamic-fold-functions.ts';
import { DYNAMIC_AXIS_FUNCTIONS } from './dynamic-axis-functions.ts';
import { DYNAMIC_MAKEARRAY_FUNCTIONS } from './dynamic-makearray-functions.ts';

export const DYNAMIC_FUNCTIONS: DefinedFunction[] = [
  ...DYNAMIC_SEQUENCE_FUNCTIONS,
  ...DYNAMIC_SORT_FUNCTIONS,
  ...DYNAMIC_UNIQUE_FUNCTIONS,
  ...DYNAMIC_SLICE_FUNCTIONS,
  ...DYNAMIC_STACK_FUNCTIONS,
  ...DYNAMIC_FLATTEN_FUNCTIONS,
  ...DYNAMIC_WRAP_FUNCTIONS,
  ...DYNAMIC_RESIZE_FUNCTIONS,
  ...DYNAMIC_TEXT_FUNCTIONS,
  ...DYNAMIC_MAP_FUNCTIONS,
  ...DYNAMIC_FOLD_FUNCTIONS,
  ...DYNAMIC_AXIS_FUNCTIONS,
  ...DYNAMIC_MAKEARRAY_FUNCTIONS,
];

export { gatedByDynamicArrays } from './dynamic-coercion.ts';
export { toNumbers } from './dynamic-coercion.ts';
export type { ReferenceValue } from '../values.ts';
export type { CalcError } from '../values.ts';
export type { Value } from '../values.ts';
export type { ScalarValue } from '../values.ts';
