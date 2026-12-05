import { Args } from '../evaluate.ts';
import { Value, error, ErrorCode } from '../values.ts';
import { complexArg, formatComplex } from './engineering-complex.ts';
import { define, type DefinedFunction } from './common.ts';

function complexSin(value: { re: number; im: number }): {
  re: number;
  im: number;
} {
  return {
    re: Math.sin(value.re) * Math.cosh(value.im),
    im: Math.cos(value.re) * Math.sinh(value.im),
  };
}

function complexCos(value: { re: number; im: number }): {
  re: number;
  im: number;
} {
  return {
    re: Math.cos(value.re) * Math.cosh(value.im),
    im: -Math.sin(value.re) * Math.sinh(value.im),
  };
}

function complexTrig(
  args: Args,
  fn: (x: number) => number,
  other: (x: number) => number,
  negative: boolean,
): Value {
  const value = complexArg(args, 0);
  if (!value) return error(ErrorCode.num);
  const re = fn(value.re) * Math.cosh(value.im);
  const im = (negative ? -1 : 1) * other(value.re) * Math.sinh(value.im);
  return formatComplex(re, im, value.suffix);
}

export const ENGINEERING_COMPLEX_TRIG_FUNCTIONS: DefinedFunction[] = [
  define('IMSIN', 1, 1, (args) => complexTrig(args, Math.sin, Math.cos, false)),
  define('IMCOS', 1, 1, (args) => complexTrig(args, Math.cos, Math.sin, true)),
  define('IMTAN', 1, 1, (args) => {
    const value = complexArg(args, 0);
    if (!value) return error(ErrorCode.num);
    const sin = complexSin(value);
    const cos = complexCos(value);
    const denominator = cos.re * cos.re + cos.im * cos.im;
    return formatComplex(
      (sin.re * cos.re + sin.im * cos.im) / denominator,
      (sin.im * cos.re - sin.re * cos.im) / denominator,
      value.suffix,
    );
  }),
  define('IMSINH', 1, 1, (args) => {
    const value = complexArg(args, 0);
    if (!value) return error(ErrorCode.num);
    return formatComplex(
      Math.sinh(value.re) * Math.cos(value.im),
      Math.cosh(value.re) * Math.sin(value.im),
      value.suffix,
    );
  }),
  define('IMCOSH', 1, 1, (args) => {
    const value = complexArg(args, 0);
    if (!value) return error(ErrorCode.num);
    return formatComplex(
      Math.cosh(value.re) * Math.cos(value.im),
      Math.sinh(value.re) * Math.sin(value.im),
      value.suffix,
    );
  }),
  define('IMSEC', 1, 1, (args) => {
    const value = complexArg(args, 0);
    if (!value) return error(ErrorCode.num);
    // TASK 124 (measured): real inputs evaluate as 1/cos(re) (IMSEC(1) -> "1.8508157176809255").
    if (value.im === 0) {
      const cos = Math.cos(value.re);
      if (cos === 0) return error(ErrorCode.num);
      return formatComplex(1 / cos, 0, value.suffix);
    }
    const cos = complexCos(value);
    const denominator = cos.re * cos.re + cos.im * cos.im;
    if (denominator === 0) return error(ErrorCode.num);
    return formatComplex(
      cos.re / denominator,
      -cos.im / denominator,
      value.suffix,
    );
  }),
  define('IMCSC', 1, 1, (args) => {
    const value = complexArg(args, 0);
    if (!value) return error(ErrorCode.num);
    if (value.im === 0) {
      const sin = Math.sin(value.re);
      if (sin === 0) return error(ErrorCode.num); // measured: IMCSC(0) -> #NUM!
      return formatComplex(1 / sin, 0, value.suffix);
    }
    const sin = complexSin(value);
    const denominator = sin.re * sin.re + sin.im * sin.im;
    if (denominator === 0) return error(ErrorCode.num);
    return formatComplex(
      sin.re / denominator,
      -sin.im / denominator,
      value.suffix,
    );
  }),
];
