import { CalcError, error, ErrorCode } from '../values.ts';

export function factorial(value: number): number | CalcError {
  let result = Math.trunc(value);
  if (result < 0) return error(ErrorCode.num);
  let product = 1;
  for (let index = 2; index <= result; index++) product *= index;
  if (!Number.isFinite(product)) return error(ErrorCode.num);
  result = product;
  return result;
}

export function combinations(n: number, k: number): number {
  const count = Math.min(k, n - k);
  let result = 1;
  for (let index = 1; index <= count; index++)
    result = (result * (n - count + index)) / index;
  return Math.round(result);
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x;
}
