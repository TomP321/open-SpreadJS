import { gammaFunction } from './special-gamma.ts';

/** Bessel function of the first kind J_n(x). */
export function besselJ(x: number, n: number): number {
  const order = Math.trunc(n);
  if (order < 0) return ((order & 1) === 0 ? 1 : -1) * besselJ(x, -order);
  const half = x / 2;
  if (Math.abs(x) > 40) {
    // Asymptotic expansion for large arguments.
    const phase = x - (order * Math.PI) / 2 - Math.PI / 4;
    return Math.sqrt(2 / (Math.PI * x)) * Math.cos(phase);
  }
  let term = Math.pow(half, order) / gammaFunction(order + 1);
  let sum = term;
  for (let k = 1; k < 500; k++) {
    term *= -(half * half) / (k * (k + order));
    sum += term;
    if (Math.abs(term) < Math.abs(sum) * 1e-17) break;
  }
  return sum;
}

export function besselI(x: number, n: number): number {
  const order = Math.trunc(n);
  let term = Math.pow(x / 2, order) / gammaFunction(order + 1);
  let sum = term;
  for (let k = 1; k < 500; k++) {
    term *= (x * x) / 4 / (k * (k + order));
    sum += term;
    if (Math.abs(term) < Math.abs(sum) * 1e-17) break;
  }
  return sum;
}
