import { linearFit } from './trendline-linear.ts';

/**
 * Solve A w = v (least-squares normal equations reduced to a square system)
 * with Gaussian elimination and partial pivoting. Returns null when singular.
 */
function solveSquare(a: number[][], v: number[]): number[] | null {
  const n = v.length;
  const m = a.map((row, i) => [...row, v[i]]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++)
      if (Math.abs(m[r][col]) > Math.abs(m[pivot][col])) pivot = r;
    if (Math.abs(m[pivot][col]) < 1e-12) continue;
    [m[col], m[pivot]] = [m[pivot], m[col]];
    const d = m[col][col];
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = m[r][col] / d;
      if (factor === 0) continue;
      for (let c = col; c <= n; c++) m[r][c] -= factor * m[col][c];
    }
  }
  const out: number[] = [];
  for (let r = 0; r < n; r++) {
    if (Math.abs(m[r][r]) < 1e-12) return null;
    out.push(m[r][n] / m[r][r]);
  }
  return out;
}

/**
 * Polynomial least-squares fit. `order` is the degree (clamped 2..6, Excel's
 * range). Returns coefficients from the constant term up to x^order.
 */
export function polynomialFit(
  xs: number[],
  ys: number[],
  order: number,
  fixedIntercept?: number,
): number[] | null {
  const degree = Math.max(1, Math.min(6, Math.round(order) || 2));
  const n = xs.length;
  if (n < 2) return null;
  if (fixedIntercept !== undefined && Number.isFinite(fixedIntercept)) {
    // Subtract the pinned constant and fit the remaining (x..x^degree) terms.
    const cols = degree;
    const a: number[][] = Array.from({ length: cols }, (_, p) =>
      Array.from({ length: cols }, (_, q) => {
        let s = 0;
        for (let i = 0; i < n; i++) s += xs[i] ** (p + 1) * xs[i] ** (q + 1);
        return s;
      }),
    );
    const v: number[] = Array.from({ length: cols }, (_, p) => {
      let s = 0;
      for (let i = 0; i < n; i++)
        s += xs[i] ** (p + 1) * (ys[i] - fixedIntercept);
      return s;
    });
    const w = solveSquare(a, v);
    if (!w) return null;
    return [fixedIntercept, ...w];
  }
  if (n < degree + 1) {
    // Not enough points for the requested degree: fall back to a straight line.
    const line = linearFit(xs, ys);
    return line ? [line.b, line.m] : null;
  }
  const a: number[][] = Array.from({ length: degree + 1 }, (_, p) =>
    Array.from({ length: degree + 1 }, (_, q) => {
      let s = 0;
      for (let i = 0; i < n; i++) s += xs[i] ** (p + q);
      return s;
    }),
  );
  const v: number[] = Array.from({ length: degree + 1 }, (_, p) => {
    let s = 0;
    for (let i = 0; i < n; i++) s += xs[i] ** p * ys[i];
    return s;
  });
  return solveSquare(a, v);
}

/** Evaluate a polynomial coefficient list (constant-first) at x. */
export function evalPolynomial(coeffs: number[], x: number): number {
  let y = 0;
  for (let i = coeffs.length - 1; i >= 0; i--) y = y * x + coeffs[i];
  return y;
}
