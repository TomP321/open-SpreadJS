import { Args } from '../evaluate.ts';
import {
  CalcError,
  dateToSerial,
  ReferenceValue,
  CalcArray,
  isError,
  error,
  ErrorCode,
} from '../values.ts';
import {
  complexParts,
  complexArg,
  formatComplex,
} from './engineering-complex.ts';
import { define, type DefinedFunction } from './common.ts';

/** TASK 124 (measured): IMSUM/IMPRODUCT flatten reference/array arguments into their cells
 * (IMSUM(A1:A3,1,2) -> "9"); a non-parseable cell (text or error) answers #NUM!
 * (IMSUM(B1:C3,1,2) and IMSUM(D1,1,2) -> #NUM!). */
function complexCollect(
  args: Args,
):
  { parts: { re: number; im: number; suffix: string }[] } | { err: CalcError } {
  const parts: { re: number; im: number; suffix: string }[] = [];
  const scalarPart = (
    cell: unknown,
  ): { re: number; im: number; suffix: string } | undefined => {
    if (typeof cell === 'number') return { re: cell, im: 0, suffix: 'i' };
    if (typeof cell === 'boolean')
      return { re: cell ? 1 : 0, im: 0, suffix: 'i' };
    if (cell instanceof Date)
      return { re: dateToSerial(cell), im: 0, suffix: 'i' };
    if (typeof cell === 'string') return complexParts(cell);
    return undefined;
  };
  for (let index = 0; index < args.count; index++) {
    const raw = args.value(index);
    if (raw instanceof ReferenceValue || raw instanceof CalcArray) {
      const matrix = args.array(index);
      for (let r = 0; r < matrix.rowCount; r++)
        for (let c = 0; c < matrix.colCount; c++) {
          const cell = matrix.at(r, c);
          if (cell === null || cell === undefined || cell === '') continue;
          if (isError(cell)) return { err: error(ErrorCode.num) };
          const parsed = scalarPart(cell);
          if (!parsed) return { err: error(ErrorCode.num) };
          parts.push(parsed);
        }
    } else if (isError(raw)) {
      return { err: error(ErrorCode.num) };
    } else {
      const parsed = complexArg(args, index);
      if (!parsed) return { err: error(ErrorCode.num) };
      parts.push(parsed);
    }
  }
  return { parts };
}

export const ENGINEERING_COMPLEX_ARITHMETIC_FUNCTIONS: DefinedFunction[] = [
  define('IMSUM', 1, 255, (args) => {
    const collected = complexCollect(args);
    if ('err' in collected) return collected.err;
    let re = 0;
    let im = 0;
    let suffix = 'i';
    for (const value of collected.parts) {
      re += value.re;
      im += value.im;
      suffix = value.suffix;
    }
    return formatComplex(re, im, suffix);
  }),
  define('IMSUB', 2, 2, (args) => {
    const a = complexArg(args, 0);
    const b = complexArg(args, 1);
    if (!a || !b) return error(ErrorCode.num);
    return formatComplex(a.re - b.re, a.im - b.im, a.suffix);
  }),
  define('IMPRODUCT', 1, 255, (args) => {
    const collected = complexCollect(args);
    if ('err' in collected) return collected.err;
    let re = 1;
    let im = 0;
    let suffix = 'i';
    for (const value of collected.parts) {
      const nextRe = re * value.re - im * value.im;
      const nextIm = re * value.im + im * value.re;
      re = nextRe;
      im = nextIm;
      suffix = value.suffix;
    }
    return formatComplex(re, im, suffix);
  }),
  define('IMDIV', 2, 2, (args) => {
    const a = complexArg(args, 0);
    const b = complexArg(args, 1);
    if (!a || !b) return error(ErrorCode.num);
    const denominator = b.re * b.re + b.im * b.im;
    if (denominator === 0) return error(ErrorCode.num);
    return formatComplex(
      (a.re * b.re + a.im * b.im) / denominator,
      (a.im * b.re - a.re * b.im) / denominator,
      a.suffix,
    );
  }),
];
