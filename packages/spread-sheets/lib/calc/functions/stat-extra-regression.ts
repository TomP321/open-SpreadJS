import { CalcError, error, ErrorCode } from '../values.ts';
import { mean } from './stat-extra-moments.ts';

interface Regression {
  slope: number;
  intercept: number;
  sse: number;
  ssr: number;
  points: number;
}

export function regress(
  x: number[],
  y: number[],
  constant: boolean,
): Regression | CalcError {
  if (x.length !== y.length || x.length < 1) return error(ErrorCode.na);
  const n = x.length;
  const mx = mean(x);
  const my = mean(y);
  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  for (let index = 0; index < n; index++) {
    sxx += (x[index]! - mx) ** 2;
    sxy += (x[index]! - mx) * (y[index]! - my);
    syy += (y[index]! - my) ** 2;
  }
  let slope: number;
  let intercept: number;
  if (constant) {
    if (sxx === 0) {
      // TASK 124 (measured): degenerate fits (a single pair / equal x values) give slope 0
      // and intercept = mean(y), not a division error.
      slope = 0;
      intercept = my;
    } else {
      slope = sxy / sxx;
      intercept = my - slope * mx;
    }
  } else {
    let sxx0 = 0;
    let sxy0 = 0;
    for (let index = 0; index < n; index++) {
      sxx0 += x[index]! * x[index]!;
      sxy0 += x[index]! * y[index]!;
    }
    slope = sxx0 === 0 ? 0 : sxy0 / sxx0;
    intercept = 0;
  }
  let sse = 0;
  let ssr = 0;
  for (let index = 0; index < n; index++) {
    const predicted = slope * x[index]! + intercept;
    sse += (y[index]! - predicted) ** 2;
  }
  ssr = syy - sse;
  void constant;
  return { slope, intercept, sse, ssr, points: n };
}
