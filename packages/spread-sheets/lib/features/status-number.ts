/**
 * Status-bar number format, measured black-box against the official bar:
 * round to 10 significant digits, then render with plain JS number text —
 * fixed notation below 1e21 (trailing zeros dropped: `153.33333333333334` ->
 * `153.3333333`, float noise cleaned: `0.30000000000000004` -> `0.3`),
 * exponential `1e+21`/`3e-10` beyond the JS thresholds. Thousands-free and
 * culture-agnostic: the official bar ignores CultureManager separators.
 */
export function statusNumber(value: number): string {
  if (!Number.isFinite(value)) return String(value);
  return String(Number(value.toPrecision(10)));
}
