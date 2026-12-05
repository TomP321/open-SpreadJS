import { CalcError, error, ErrorCode } from '../values.ts';
import { clampType, pow } from './financial-annuity.ts';

// TASK 124 (measured on the trial): RATE iterates Newton's method from the guess
// (10 % when omitted), at most 20 iterations, and answers #NUM! unless |f(rate)|
// reaches ~1e-7 inside the domain 1+rate > 0 (RATE(10,-100,1000), RATE(4,-50,200)
// and RATE(1,2,3) all diverge and answer #NUM!; RATE(10,-100,1001) = -0.00018168606454228).
export function solveRate(
  nperValue: number,
  payment: number,
  pvValue: number,
  fvValue: number,
  type: number,
  guess: number,
): number | CalcError {
  if (nperValue <= 0) return error(ErrorCode.num);
  type = clampType(type);
  let rate = guess;
  if (!(1 + rate > 0)) return error(ErrorCode.num);
  // TASK 126: the trial still converges ordinary loans (RATE(360,-1073.64,200000) ->
  // 0.00416664453634552, oracle fin-369), so the 20-iteration reading was too tight:
  // iterate up to 60 with the same |f| < 1e-7 stop and keep the domain/finiteness guards
  // that produce #NUM! for the diverging battery cases RATE(1,2,3) and RATE(0,-1,…).
  for (let iteration = 0; iteration < 60; iteration++) {
    const factor = pow(1 + rate, nperValue);
    if (!Number.isFinite(factor)) return error(ErrorCode.num);
    const f =
      pvValue * factor +
      payment * (1 + rate * type) * ((factor - 1) / rate) +
      fvValue;
    if (Math.abs(f) < 1e-7) return rate;
    const derivative =
      nperValue * pvValue * pow(1 + rate, nperValue - 1) +
      payment *
        (type * ((factor - 1) / rate) +
          (1 + rate * type) *
            ((nperValue * pow(1 + rate, nperValue - 1) * rate - (factor - 1)) /
              (rate * rate)));
    if (derivative === 0 || !Number.isFinite(f) || !Number.isFinite(derivative))
      return error(ErrorCode.num);
    const next = rate - f / derivative;
    if (!Number.isFinite(next) || !(1 + next > 0)) return error(ErrorCode.num);
    rate = next;
  }
  return error(ErrorCode.num);
}
