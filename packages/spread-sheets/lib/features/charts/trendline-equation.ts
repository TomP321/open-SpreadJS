/** Format a regression coefficient Excel-style: up to 6 significant digits, trailing zeros trimmed, scientific for extremes. */
export function formatCoefficient(value: number): string {
  if (!Number.isFinite(value)) return String(value);
  const abs = Math.abs(value);
  if (abs !== 0 && (abs < 1e-4 || abs >= 1e6)) {
    return value.toExponential(4).replace(/e([+-])(\d)$/, 'e$10$2');
  }
  // Up to 6 significant digits, trimming trailing zeros (Excel's display form).
  const text = Number(value.toPrecision(6)).toString();
  return text;
}

/** Build " + b" / " - b" for the constant term of an equation. */
export function constantTerm(b: number): string {
  return `${b < 0 ? ' - ' : ' + '}${formatCoefficient(Math.abs(b))}`;
}

/** "y = c6x^6 + ... + c1x + c0", skipping zero terms (but keeping a lone constant). */
export function polynomialText(coeffs: number[], degree: number): string {
  const terms = coeffs
    .map((c, p) => ({ c, p }))
    .filter((t) => t.c !== 0 && t.p <= degree)
    .reverse();
  if (!terms.length) return 'y = 0';
  let text = '';
  terms.forEach((t, index) => {
    const mag = formatCoefficient(Math.abs(t.c));
    let term: string;
    if (t.p === 0) term = mag;
    else if (t.p === 1) term = `${mag}x`;
    else term = `${mag}x^${t.p}`;
    if (index === 0) text += t.c < 0 ? `y = -${term}` : `y = ${term}`;
    else text += `${t.c < 0 ? ' - ' : ' + '}${term}`;
  });
  return text;
}
