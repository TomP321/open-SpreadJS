import { besselI, besselJ } from './special.ts';

// TASK 124 (measured): the trial evaluates Y_n/K_n from the small-x logarithmic series for
// order 0, the Wronskian identities (I0*K1 + I1*K0 = 1/x, J0*Y1 - J1*Y0 = -2/(pi*x)) for
// order 1, and the standard upward recurrences from there (BESSELK(1,2) -> 1.62483889863518,
// BESSELY(1,2) -> -1.65068260681625).
const EULER_GAMMA = 0.5772156649015329;

export function besselKFull(x: number, n: number): number {
  const i0 = besselI(x, 0);
  const i1 = besselI(x, 1);
  let k0 = -(Math.log(x / 2) + EULER_GAMMA) * i0;
  let term = 1;
  let harmonic = 0;
  for (let k = 1; k < 200; k++) {
    term *= (x * x) / 4 / (k * k);
    harmonic += 1 / k;
    const add = term * harmonic;
    k0 += add;
    if (add < Math.abs(k0) * 1e-17) break;
  }
  const k1 = (1 / x - i1 * k0) / i0;
  if (n === 0) return k0;
  if (n === 1) return k1;
  let prev = k0;
  let cur = k1;
  for (let m = 1; m < n; m++) {
    const next = prev + ((2 * m) / x) * cur;
    prev = cur;
    cur = next;
  }
  return cur;
}

export function besselYFull(x: number, n: number): number {
  const j0 = besselJ(x, 0);
  const j1 = besselJ(x, 1);
  let series = 0;
  let term = 1;
  let harmonic = 0;
  let sign = -1;
  for (let k = 1; k < 200; k++) {
    term *= (x * x) / 4 / (k * k);
    harmonic += 1 / k;
    sign = -sign;
    const add = term * harmonic * sign;
    series += add;
    if (Math.abs(add) < Math.abs(series) * 1e-17) break;
  }
  const y0 = (2 / Math.PI) * ((Math.log(x / 2) + EULER_GAMMA) * j0 + series);
  const y1 = (j1 * y0 - 2 / (Math.PI * x)) / j0;
  if (n === 0) return y0;
  if (n === 1) return y1;
  let prev = y0;
  let cur = y1;
  for (let m = 1; m < n; m++) {
    const next = ((2 * m) / x) * cur - prev;
    prev = cur;
    cur = next;
  }
  return cur;
}
