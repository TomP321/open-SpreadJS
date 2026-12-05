/**
 * The trial's PDF add-on prints `General`-formatted numbers shortened to the
 * column width (TASK 117 probes `g7b`/`g7c`): a float whose JS string carries
 * noise (`25.009999999999998`) prints as its 7-significant-digit form
 * (`25,01000`); anything wider than the column falls back to shorter
 * `toPrecision` forms and finally to Excel-style scientific notation
 * (`1,23E+07` for `12345678.9` in a 62 px column, unchanged in a 200 px one).
 * The rule is PDF-only: `getText()` on the trial answers the full string.
 */
export function pdfGeneralNumber(
  value: unknown,
  rawText: string,
  style: object,
  availableWidth: number,
  measure: (text: string) => number,
  decimalSeparator = '.',
): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) return rawText;
  // A plain style object can carry an optional formatter without declaring its shape.
  const formatter = (style as { formatter?: unknown }).formatter;
  if (
    formatter != null &&
    String(formatter).trim() !== '' &&
    String(formatter).trim().toLowerCase() !== 'general'
  )
    return rawText;
  const loc = (s: string): string =>
    decimalSeparator === '.' ? s : s.replace(/\./g, decimalSeparator);
  const raw = String(value);
  const digits = (raw.replace(/[-+]/g, '').match(/\d/g) ?? [])
    .join('')
    .replace(/^0+/, '').length;
  const e = (v: number, _exp: number): string => {
    const sign = v < 0 ? '-' : '';
    const a = Math.abs(v);
    const m = a.toExponential(2);
    const [mant, eRaw] = m.split('e');
    const expNum = Math.abs(Number(eRaw));
    return (
      sign +
      mant.replace('.', decimalSeparator) +
      'E' +
      (Number(eRaw) < 0 ? '−' : '+') +
      String(expNum).padStart(2, '0')
    );
  };
  let s = digits > 15 ? value.toPrecision(7) : raw;
  if (/[eE]/.test(s)) s = e(value, Number(s.split(/[eE]/)[1]));
  else s = loc(s);
  if (measure(s) <= availableWidth) return s;
  for (let k = 6; k >= 3; k--) {
    let t = value.toPrecision(k);
    if (/[eE]/.test(t)) t = e(value, Number(t.split(/[eE]/)[1]));
    else t = loc(t);
    if (measure(t) <= availableWidth) return t;
  }
  return e(value, 0);
}
