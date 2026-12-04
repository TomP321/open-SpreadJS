import { CultureManager } from './culture.ts';

/** The current culture's decimal separator (`.` for en-us, `,` for it-it...). */
export function currentDecimalSeparator(): string {
  const culture = CultureManager.getCultureInfo(CultureManager.culture());
  return culture?.NumberFormat?.numberDecimalSeparator ?? '.';
}

/** The `General` display text of a number: `String(value)` with the culture's decimal separator. */
export function generalNumberText(value: number): string {
  const text = String(value);
  const dec = currentDecimalSeparator();
  return dec === '.' ? text : text.replace('.', dec);
}

/** Round half away from zero through the decimal string (so `1.005` -> `1.01`, `-2.5` -> `-3`). */
export function roundDecimal(abs: number, decimals: number): number {
  // `toFixed` first so numbers whose String() is already `e` notation (`1e-12`) shift correctly.
  const shifted = Number(`${abs.toFixed(decimals + 2)}e${decimals}`);
  if (!Number.isFinite(shifted)) return abs;
  return Number(`${Math.round(shifted)}e-${decimals}`);
}

/** `1.23457E+12`-style scientific candidate with `decimals` mantissa decimals (exponent >= 2 digits). */
export function scientific(abs: number, decimals: number): string | null {
  const text = abs.toExponential(decimals);
  const match = /^(\d+)(?:\.(\d+))?e([+-])(\d+)$/.exec(text);
  if (!match) return null;
  const mantissa = match[2] ? `${match[1]}.${match[2]}` : match[1];
  const exponent = match[4].length >= 2 ? match[4] : `0${match[4]}`;
  return `${mantissa}E${match[3]}${exponent}`;
}
