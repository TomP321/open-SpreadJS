/** Round to the precision PDF content streams use (4 decimals). */
export function pdfNumber(value: number): number {
  if (!Number.isFinite(value)) return 0;
  const rounded = Math.round(value * 1e4) / 1e4;
  return Object.is(rounded, -0) ? 0 : rounded;
}

/** Number formatting for PDF: fixed decimal notation, at most 4 decimals. */
export function pdfNumberText(value: number): string {
  const n = pdfNumber(value);
  if (Number.isInteger(n) && Math.abs(n) < 1e15) return String(n);
  return n.toFixed(4).replace(/0+$/, '').replace(/\.$/, '');
}
