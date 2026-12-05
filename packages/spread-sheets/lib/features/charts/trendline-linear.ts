/** Ordinary least-squares line y = m x + b; when `fixedIntercept` is finite b is pinned and only the slope is fitted. */
export function linearFit(
  xs: number[],
  ys: number[],
  fixedIntercept?: number,
): { m: number; b: number } | null {
  const n = xs.length;
  if (n === 0) return null;
  if (fixedIntercept !== undefined && Number.isFinite(fixedIntercept)) {
    // Force through (0, fixedIntercept): minimise sum (y_i - (m x_i + b))^2.
    let num = 0;
    let den = 0;
    for (let i = 0; i < n; i++) {
      num += xs[i] * (ys[i] - fixedIntercept);
      den += xs[i] * xs[i];
    }
    const m = den !== 0 ? num / den : 0;
    return { m, b: fixedIntercept };
  }
  if (n < 2) return null;
  let sx = 0;
  let sy = 0;
  let sxx = 0;
  let sxy = 0;
  for (let i = 0; i < n; i++) {
    sx += xs[i];
    sy += ys[i];
    sxx += xs[i] * xs[i];
    sxy += xs[i] * ys[i];
  }
  const den = n * sxx - sx * sx;
  if (den === 0) return null;
  const m = (n * sxy - sx * sy) / den;
  const b = (sy - m * sx) / n;
  return { m, b };
}
