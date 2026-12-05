/** Drop null / non-finite pairs, keeping x and y aligned. */
export function clean(
  xs: (number | null)[],
  ys: (number | null)[],
): { xs: number[]; ys: number[] } {
  const cx: number[] = [];
  const cy: number[] = [];
  for (let i = 0; i < ys.length; i++) {
    const y = ys[i];
    const x = xs[i] ?? i + 1;
    if (y === null || y === undefined || !Number.isFinite(y)) continue;
    if (!Number.isFinite(x)) continue;
    cx.push(x);
    cy.push(y);
  }
  return { xs: cx, ys: cy };
}

/** Sum-of-squares R^2 for a fitted predictor. */
export function rSquared(
  xs: number[],
  ys: number[],
  predict: (x: number) => number | null,
): number | null {
  const n = ys.length;
  if (n < 2) return null;
  const mean = ys.reduce((s, y) => s + y, 0) / n;
  let ssRes = 0;
  let ssTot = 0;
  for (let i = 0; i < n; i++) {
    const p = predict(xs[i]);
    if (p === null) return null;
    ssRes += (ys[i] - p) ** 2;
    ssTot += (ys[i] - mean) ** 2;
  }
  if (ssTot === 0) return null;
  return 1 - ssRes / ssTot;
}
