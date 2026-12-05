import { CalcError, error, ErrorCode } from '../values.ts';
import { forMath } from './common.ts';

export function pow(base: number, exponent: number): number {
  return Math.pow(base, exponent);
}

// TASK 124 (measured on the trial, PMT/FV/PV/NPER family): the `type` argument is
// clamped — any non-zero value behaves as 1 (FV(0.1,2,3,4,5) == FV(0.1,2,3,4,1)).
export function clampType(type: number): number {
  return type !== 0 ? 1 : 0;
}

export function pmt(
  rate: number,
  nper: number,
  pv: number,
  fv: number,
  type: number,
): number | CalcError {
  if (nper === 0) return error(ErrorCode.num);
  type = clampType(type);
  if (rate === 0) return -(pv + fv) / nper;
  const factor = pow(1 + rate, nper);
  return (-(pv * factor + fv) * rate) / ((1 + rate * type) * (factor - 1));
}

export function fv(
  rate: number,
  nper: number,
  payment: number,
  pv: number,
  type: number,
): number {
  type = clampType(type);
  if (rate === 0) return -(pv + payment * nper);
  const factor = pow(1 + rate, nper);
  return -(pv * factor + payment * (1 + rate * type) * ((factor - 1) / rate));
}

export function pv(
  rate: number,
  nper: number,
  payment: number,
  fvValue: number,
  type: number,
): number {
  type = clampType(type);
  if (rate === 0) return -payment * nper - fvValue;
  const factor = pow(1 + rate, nper);
  return (
    -(fvValue + payment * (1 + rate * type) * ((factor - 1) / rate)) / factor
  );
}

export function nper(
  rate: number,
  payment: number,
  pvValue: number,
  fvValue: number,
  type: number,
): number {
  type = clampType(type);
  if (rate === 0) return -(pvValue + fvValue) / payment;
  const numerator = payment * (1 + rate * type) - fvValue * rate;
  const denominator = pvValue * rate + payment * (1 + rate * type);
  return Math.log(numerator / denominator) / Math.log(1 + rate);
}

export function ipmtValue(
  rate: number,
  period: number,
  nperValue: number,
  pvValue: number,
  fvValue: number,
  type: number,
): number {
  const payment = forMath(pmt(rate, nperValue, pvValue, fvValue, type));
  if (type !== 0 && period === 1) return 0;
  const offset = type !== 0 ? period - 1 : period - 1;
  const balance =
    pvValue * pow(1 + rate, offset) +
    payment * ((pow(1 + rate, offset) - 1) / rate);
  if (type !== 0) return -balance * rate;
  return -(balance + payment) * rate * 0 - balance * rate;
}
