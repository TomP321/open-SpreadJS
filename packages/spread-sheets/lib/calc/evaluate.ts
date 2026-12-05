export type {
  EvalHost,
  CustomFunctionLike,
  EvalContext,
} from './evaluate-types.ts';
export { cellKey } from './evaluate-cell-key.ts';
export {
  ExternalRangeArray,
  implicitIntersect,
} from './evaluate-intersection.ts';
export { scalar, toNumber, toText, toBoolean } from './evaluate-coercion.ts';
export { compareValues } from './evaluate-compare.ts';
export type { CompareResult } from './evaluate-compare.ts';
export {
  MAX_ARRAY_CELLS,
  toMatrix,
  matrixSize,
  elementwise,
  mapMatrix,
} from './evaluate-matrix.ts';
export { sumReferenceValues } from './evaluate-sum.ts';
export { Evaluator } from './evaluate-class.ts';
export { Args } from './evaluate-args.ts';
export { excelPower } from './evaluate-arithmetic.ts';
export { applyBinaryScalar } from './evaluate-binary.ts';
export {
  registerFunction,
  registerFunctions,
  getBuiltin,
  builtinNames,
  builtinList,
} from './evaluate-registry.ts';
export type { BuiltinFunction } from './evaluate-registry.ts';
export { astToText } from './parser.ts';
export {
  raise,
  raiseError,
  normalizeNumber,
  numberToText,
  dateToSerial,
  MISSING,
  CalcArray,
  CalcError,
  ReferenceValue,
} from './values.ts';
export type { ScalarValue, Value } from './values.ts';
