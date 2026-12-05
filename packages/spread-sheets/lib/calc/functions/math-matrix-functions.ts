import { define, numeric, type DefinedFunction } from './common.ts';
import { toNumberMatrix, determinant, invert, matMul } from './math-matrix.ts';
import { error, ErrorCode, CalcArray } from '../values.ts';

export const MATH_MATRIX_FUNCTIONS: DefinedFunction[] = [
  define('MDETERM', 1, 1, (args, ctx) => {
    const matrix = toNumberMatrix(args, ctx, 0);
    if (!matrix.length || matrix.length !== matrix[0]?.length)
      return error(ErrorCode.value);
    return numeric(determinant(matrix));
  }),
  define('MINVERSE', 1, 1, (args, ctx) => {
    const matrix = toNumberMatrix(args, ctx, 0);
    if (!matrix.length || matrix.length !== matrix[0]?.length)
      return error(ErrorCode.value);
    const inverse = invert(matrix);
    return inverse ? new CalcArray(inverse) : error(ErrorCode.num);
  }),
  define('MMULT', 2, 2, (args, ctx) => {
    const a = toNumberMatrix(args, ctx, 0);
    const b = toNumberMatrix(args, ctx, 1);
    if (!a.length || !b.length || a[0]?.length !== b.length)
      return error(ErrorCode.value);
    return new CalcArray(matMul(a, b));
  }),
  define('MUNIT', 1, 1, (args) => {
    const size = Math.trunc(args.number(0));
    if (size < 1) return error(ErrorCode.value);
    return new CalcArray(
      Array.from({ length: size }, (_, row) =>
        Array.from({ length: size }, (_, col) => (row === col ? 1 : 0)),
      ),
    );
  }),
];
