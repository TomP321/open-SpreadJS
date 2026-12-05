import type { NumberOptions } from './common-number-options.ts';

// Const assertion preserves the literal modes and readonly catalog entries.
export const NUMBER_MODES = {
  sum: {
    refText: 'coerce',
    refBool: 'coerce',
    arrayText: 'ignore',
    arrayBool: 'ignore',
    directText: 'ignore',
    directBool: 'coerce',
  },
  // TASK 124 (measured on the trial): AVERAGE/MAX/MIN/STDEV*/VAR*/PRODUCT reject a DIRECT
  // boolean with #VALUE! while ignoring booleans found inside references.
  average: {
    refText: 'ignore',
    refBool: 'ignore',
    arrayText: 'ignore',
    arrayBool: 'ignore',
    directText: 'error',
    directBool: 'error',
  },
  // TASK 124: STDEVA/VARA/VARPA/STDEVPA family — reference text -> numeric or 0.
  avar: {
    refText: 'zero',
    refBool: 'coerce',
    arrayText: 'zero',
    arrayBool: 'coerce',
    refNull: 'skip',
    directText: 'coerce',
    directBool: 'error',
  },
  // TASK 124 (measured): MODE.MULT counts reference text as its numeric value (or a
  // literal 0 when unparseable) and blanks as 0 (MODE.MULT(B1:C3,1,2) -> 0).
  modemult: {
    refText: 'zero',
    refBool: 'coerce',
    arrayText: 'zero',
    arrayBool: 'coerce',
    refNull: 'zero',
    directText: 'error',
    directBool: 'coerce',
  },
  // TASK 124: STDEVA/VARA/VARPA accept a direct boolean (measured #DIV/0!/0 results),
  // while the trial's VARA rejects it with #VALUE!.
  avarCoerce: {
    refText: 'zero',
    refBool: 'coerce',
    arrayText: 'zero',
    arrayBool: 'coerce',
    refNull: 'skip',
    directText: 'coerce',
    directBool: 'coerce',
  },
  // TASK 124: AVERAGEA family — reference/array text always counts as 0.
  averagea: {
    refText: 'allZero',
    refBool: 'coerce',
    arrayText: 'allZero',
    arrayBool: 'coerce',
    refNull: 'skip',
    directText: 'coerce',
    directBool: 'coerce',
  },
  // TASK 124: LARGE/SMALL family — booleans inside references are ignored.
  large: {
    refText: 'coerce',
    refBool: 'ignore',
    arrayText: 'coerce',
    arrayBool: 'ignore',
    directText: 'error',
    directBool: 'error',
  },
  // TASK 124: SKEW.P — reference text -> numeric when parseable, otherwise skipped;
  // booleans ignored everywhere (measured SKEW.P(B1:C3,1,2) counts {4, 5, 0, 1, 2}).
  skewp: {
    refText: 'coerce',
    refBool: 'ignore',
    arrayText: 'coerce',
    arrayBool: 'ignore',
    refNull: 'skip',
    directText: 'ignore',
    directBool: 'ignore',
  },
  // TASK 124 (measured): QUARTILE/PERCENTILE family ignores text and booleans inside
  // references entirely (QUARTILE.EXC(B1:C3,1) -> #NUM! with only {4, 0} counted).
  quartile: {
    refText: 'ignore',
    refBool: 'ignore',
    arrayText: 'ignore',
    arrayBool: 'ignore',
    refNull: 'skip',
    directText: 'coerce',
    directBool: 'coerce',
  },
  median: {
    refText: 'coerce',
    refBool: 'coerce',
    arrayText: 'ignore',
    arrayBool: 'ignore',
    directText: 'coerce',
    directBool: 'coerce',
  },
  a: {
    refText: 'coerce',
    refBool: 'coerce',
    arrayText: 'ignore',
    arrayBool: 'ignore',
    directText: 'coerce',
    directBool: 'coerce',
  },
  count: {
    refText: 'ignore',
    refBool: 'ignore',
    directText: 'ignore',
    directBool: 'ignore',
  },
  sumsq: {
    refText: 'coerce',
    refBool: 'coerce',
    arrayText: 'ignore',
    arrayBool: 'ignore',
    directText: 'coerce',
    directBool: 'coerce',
  },
} as const satisfies Record<string, NumberOptions>;
