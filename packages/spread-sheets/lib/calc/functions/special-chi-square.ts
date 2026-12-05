import { gammaP, lgamma } from './special-gamma.ts';

export function chiSquareCdf(x: number, df: number): number {
  if (x <= 0) return 0;
  return gammaP(df / 2, x / 2);
}

export function chiSquarePdf(x: number, df: number): number {
  if (x <= 0) {
    if (df === 2) return 0.5;
    return 0;
  }
  return Math.exp(
    (df / 2 - 1) * Math.log(x) -
      x / 2 -
      (df / 2) * Math.log(2) -
      lgamma(df / 2),
  );
}

export function chiSquareInv(p: number, df: number): number {
  if (p <= 0 || p >= 1) return NaN;
  let low = 0;
  let high = Math.max(100, df * 10);
  while (chiSquareCdf(high, df) < p) high *= 2;
  for (let iteration = 0; iteration < 200; iteration++) {
    const mid = (low + high) / 2;
    if (chiSquareCdf(mid, df) < p) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}
