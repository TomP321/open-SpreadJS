import {
  currentDecimalSeparator,
  roundDecimal,
  scientific,
} from './general-fit-numeric.ts';

/**
 * The text a General numeric cell paints when `base` does not fit `avail` pixels, or `null` when
 * nothing fits (the caller then paints its `#` run). `measure` runs in the same pixel space as
 * `avail` (the caller passes the paint context, so zoom scales both sides alike).
 */
export function generalFitText(
  value: number,
  base: string,
  avail: number,
  measure: (text: string) => number,
): string | null {
  if (!Number.isFinite(value)) return null;
  const dec = currentDecimalSeparator();
  const localize = (text: string): string =>
    dec === '.' ? text : text.replace('.', dec);
  const fits = (text: string): boolean => measure(text) <= avail;
  const raw = String(value);
  const sign = raw.startsWith('-') ? '-' : '';
  const absRaw = sign ? raw.slice(1) : raw;
  const candidates: string[] = [];
  const push = (unsigned: string | null): void => {
    if (unsigned === null) return;
    // A rounded zero never keeps the minus sign (the trial paints `0`, not `-0`).
    candidates.push(localize(unsigned === '0' ? unsigned : sign + unsigned));
  };

  const exponent = /^(\d+)(?:\.(\d+))?e([+-]\d+)$/.exec(absRaw);
  if (exponent) {
    // A 10-or-more-digit exponent is never shown in the lowercase JS form: the canonical
    // `d.dddddE±dd` text is the base (trial: `1e+21` shows `1.00000E+21` even in 200 px).
    const from = dec === '.' ? absRaw : absRaw.replace(dec, '.');
    const expDigits = Math.abs(Number(exponent[3]));
    if (expDigits >= 10) {
      const canonical = scientific(Number(from), 5);
      if (canonical !== null && fits(localize(canonical)))
        return localize(sign + canonical);
      for (let decimals = 4; decimals >= 0; decimals--)
        push(scientific(Number(from), decimals));
    } else {
      // A shorter (|exponent| < 10) JS `e` base (`1e-7`, `1.5e-7`) is NOT shown as soon as it
      // fits — the trial paints the scientific chain instead (`1E-07`, `1.00E-07`...) and falls
      // back to the lowercase base only in a very wide column. Measured (trial font, zoom 100 %):
      // `1e-7` (24 px) appears at 68 px columns but not at 64; `1.5e-7` (35 px) at 76 but not 72.
      // The gate `avail >= w(base) + w(d0 scientific) + 3` (62 px / 73 px) matches both series.
      const base = localize(sign + absRaw);
      const d0 = scientific(Number(from), 0);
      if (d0 !== null && avail >= measure(base) + measure(localize(d0)) + 3)
        return base;
      for (let decimals = 5; decimals >= 0; decimals--)
        push(scientific(Number(from), decimals));
    }
    const wholeText = String(roundDecimal(Math.abs(value), 0));
    if (!wholeText.includes('e')) push(wholeText);
  } else if (absRaw.includes('.')) {
    if (fits(base)) return base;
    const decimals = absRaw.slice(absRaw.indexOf('.') + 1).length;
    const abs = Number(dec === '.' ? absRaw : absRaw.replace(dec, '.'));
    let roundedToZero = false;
    for (let d = decimals - 1; d >= 1; d--) {
      const rounded = roundDecimal(abs, d);
      if (rounded === 0) {
        roundedToZero = true;
        continue; // `0.0000`-style candidates are never painted
      }
      push(rounded.toFixed(d));
    }
    const whole = roundDecimal(abs, 0);
    if (whole !== 0) push(String(whole));
    for (let d = 5; d >= 0; d--) push(scientific(abs, d));
    if (roundedToZero || whole === 0) push('0');
  } else {
    // Plain integer base: scientific notation is the only shortening (the base cannot be reduced).
    if (fits(base)) return base;
    const abs = Number(absRaw);
    for (let d = 5; d >= 0; d--) push(scientific(abs, d));
  }

  for (const candidate of candidates) if (fits(candidate)) return candidate;
  return null;
}
