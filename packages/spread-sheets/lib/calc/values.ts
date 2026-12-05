/**
 * Runtime value model of the calculation engine.
 *
 * Formula results are plain scalars (`number`, `string`, `boolean`, `Date`,
 * `null`), formula errors, array values or references. Keeping references as a
 * first-class value is what allows functions such as ROW, OFFSET and INDEX to
 * observe the address of their argument instead of only its contents.
 */

export {
  ErrorCode,
  ErrorCodeValueMap,
  CalcError,
  isErrorString,
  isError,
  error,
  ErrorThrown,
  raise,
  raiseError,
} from './value-errors.ts';
export type { ErrorCodeValue } from './value-errors.ts';
export { MissingValue, MISSING, isMissing } from './value-missing.ts';
export type { Missing } from './value-missing.ts';
export { CalcArray, isArray } from './value-array.ts';
export { ReferenceValue, isReference } from './value-reference.ts';
export type { AreaRef } from './value-reference.ts';
export { isLambda, lookupVar } from './value-environment.ts';
export type { LambdaValue, EvalEnvironment } from './value-environment.ts';
export type { ScalarValue, Value } from './value-types.ts';
export {
  SparklineExValue,
  BarcodeExValue,
  ImageExValue,
} from './value-extensions.ts';
export {
  SERIAL_EPOCH,
  dateToSerial,
  serialToDate,
  makeDate,
} from './value-dates.ts';
export {
  normalizeNumber,
  numberToText,
  parseNumberText,
} from './value-numbers.ts';
export { compareText } from './value-text.ts';
