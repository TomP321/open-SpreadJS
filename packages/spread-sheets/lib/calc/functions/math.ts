/** Mathematical and trig functions. */
import { type DefinedFunction } from './common.ts';
import { MATH_SUM_FUNCTIONS } from './math-sum-functions.ts';
import { MATH_PRODUCT_FUNCTIONS } from './math-product-functions.ts';
import { MATH_AGGREGATE_FUNCTIONS } from './math-aggregate-functions.ts';
import { MATH_ROUNDING_FUNCTIONS } from './math-rounding-functions.ts';
import { MATH_SCALAR_FUNCTIONS } from './math-scalar-functions.ts';
import { MATH_TRIG_FUNCTIONS } from './math-trig-functions.ts';
import { MATH_COMBINATORIC_FUNCTIONS } from './math-combinatoric-functions.ts';
import { MATH_INTEGER_FUNCTIONS } from './math-integer-functions.ts';
import { MATH_CONVERSION_FUNCTIONS } from './math-conversion-functions.ts';
import { MATH_MATRIX_FUNCTIONS } from './math-matrix-functions.ts';
import { MATH_SERIES_FUNCTIONS } from './math-series-functions.ts';
import { MATH_RANDOM_FUNCTIONS } from './math-random-functions.ts';

export const MATH_FUNCTIONS: DefinedFunction[] = [
  ...MATH_SUM_FUNCTIONS,
  ...MATH_PRODUCT_FUNCTIONS,
  ...MATH_AGGREGATE_FUNCTIONS,
  ...MATH_ROUNDING_FUNCTIONS,
  ...MATH_SCALAR_FUNCTIONS,
  ...MATH_TRIG_FUNCTIONS,
  ...MATH_COMBINATORIC_FUNCTIONS,
  ...MATH_INTEGER_FUNCTIONS,
  ...MATH_CONVERSION_FUNCTIONS,
  ...MATH_MATRIX_FUNCTIONS,
  ...MATH_SERIES_FUNCTIONS,
  ...MATH_RANDOM_FUNCTIONS,
];

export { roundValue } from './math-rounding.ts';
export { toRoman } from './math-roman.ts';
export { fromRoman } from './math-roman.ts';
export { sumValue } from './math-criteria.ts';
export { multiCriteria } from './math-multi-criteria.ts';
export { criteriaSum } from './math-criteria.ts';
export { numberToText } from '../values.ts';
