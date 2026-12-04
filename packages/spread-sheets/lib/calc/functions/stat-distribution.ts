import { Args } from '../evaluate.ts';
import { CalcError, error, ErrorCode } from '../values.ts';
import { normalInv } from './special.ts';

export function distributionBool(args: Args, index: number): boolean {
  return args.boolean(index);
}

export function checkProb(value: number): number | CalcError {
  if (value <= 0 || value > 1) return error(ErrorCode.num);
  return value;
}

// TASK 124 (measured on the trial): its inverse solvers clamp p=0/1 to the ends of their
// search domain instead of erroring — NORM.S.INV(1) -> 1.79769e308 (the trial's clamped
// maximum double), T.INV(1,2) -> 134217728 (2^27), CHISQ.INV(1,2) -> 128, CHISQ.INV.RT(1,2) -> 0.
export const MAXDBL = 1.79769e308;

export function clampFinite(value: number): number {
  if (value === Infinity) return MAXDBL;
  if (value === -Infinity) return -MAXDBL;
  return value;
}

export function checkProbInclusive(value: number): number | CalcError {
  if (value < 0 || value > 1) return error(ErrorCode.num);
  return value;
}

export function normalInvClamped(p: number): number {
  if (p >= 1) return MAXDBL;
  if (p <= 0) return -MAXDBL;
  return normalInv(p);
}
