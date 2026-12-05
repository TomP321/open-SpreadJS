import { define, type DefinedFunction } from './common.ts';
import {
  baseConvert,
  BIN_BITS,
  OCT_BITS,
  HEX_BITS,
  fromTwosComplement,
} from './engineering-base.ts';
import { isError } from '../values.ts';

export const ENGINEERING_BASE_FUNCTIONS: DefinedFunction[] = [
  define('DEC2BIN', 1, 2, (args) =>
    baseConvert(
      args.number(0),
      10,
      2,
      BIN_BITS,
      args.isMissing(1) ? undefined : Math.trunc(args.number(1)),
    ),
  ),
  define('DEC2OCT', 1, 2, (args) =>
    baseConvert(
      args.number(0),
      10,
      8,
      OCT_BITS,
      args.isMissing(1) ? undefined : Math.trunc(args.number(1)),
    ),
  ),
  define('DEC2HEX', 1, 2, (args) =>
    baseConvert(
      args.number(0),
      10,
      16,
      HEX_BITS,
      args.isMissing(1) ? undefined : Math.trunc(args.number(1)),
    ),
  ),
  define('BIN2DEC', 1, 1, (args) => {
    const text = args.text(0);
    const value = fromTwosComplement(text, 2, BIN_BITS);
    return isError(value) ? value : value;
  }),
  define('OCT2DEC', 1, 1, (args) => {
    const value = fromTwosComplement(args.text(0), 8, OCT_BITS);
    return isError(value) ? value : value;
  }),
  define('HEX2DEC', 1, 1, (args) => {
    const value = fromTwosComplement(args.text(0), 16, HEX_BITS);
    return isError(value) ? value : value;
  }),
  define('BIN2OCT', 1, 2, (args) => {
    const places = args.isMissing(1) ? undefined : Math.trunc(args.number(1)); // measured: `places` converts first (BIN2OCT("foo","bar") -> #VALUE!)
    const value = fromTwosComplement(args.text(0), 2, BIN_BITS);
    if (isError(value)) return value;
    return baseConvert(value, 10, 8, OCT_BITS, places);
  }),
  define('BIN2HEX', 1, 2, (args) => {
    const places = args.isMissing(1) ? undefined : Math.trunc(args.number(1)); // measured: places converts first
    const value = fromTwosComplement(args.text(0), 2, BIN_BITS);
    if (isError(value)) return value;
    return baseConvert(value, 10, 16, HEX_BITS, places);
  }),
  define('OCT2BIN', 1, 2, (args) => {
    const places = args.isMissing(1) ? undefined : Math.trunc(args.number(1)); // measured: places converts first
    const value = fromTwosComplement(args.text(0), 8, OCT_BITS);
    if (isError(value)) return value;
    return baseConvert(value, 10, 2, BIN_BITS, places);
  }),
  define('OCT2HEX', 1, 2, (args) => {
    const places = args.isMissing(1) ? undefined : Math.trunc(args.number(1)); // measured: places converts first
    const value = fromTwosComplement(args.text(0), 8, OCT_BITS);
    if (isError(value)) return value;
    return baseConvert(value, 10, 16, HEX_BITS, places);
  }),
  define('HEX2BIN', 1, 2, (args) => {
    const places = args.isMissing(1) ? undefined : Math.trunc(args.number(1)); // measured: places converts first
    const value = fromTwosComplement(args.text(0), 16, HEX_BITS);
    if (isError(value)) return value;
    return baseConvert(value, 10, 2, BIN_BITS, places);
  }),
  define('HEX2OCT', 1, 2, (args) => {
    const places = args.isMissing(1) ? undefined : Math.trunc(args.number(1)); // measured: places converts first
    const value = fromTwosComplement(args.text(0), 16, HEX_BITS);
    if (isError(value)) return value;
    return baseConvert(value, 10, 8, OCT_BITS, places);
  }),
];
