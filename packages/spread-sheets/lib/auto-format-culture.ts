import { CultureManager } from './culture.ts';

/** The culture's separators (the trial reads the typed text through the CURRENT culture). */
function separators(): { dec: string; grp: string } {
  // The legacy capitalized properties are carried by the open NumberCulture record.
  const format = CultureManager.getCultureInfo(CultureManager.culture())
    ?.NumberFormat as
    | { NumberDecimalSeparator?: string; NumberGroupSeparator?: string }
    | undefined;
  return {
    dec: format?.NumberDecimalSeparator ?? '.',
    grp: format?.NumberGroupSeparator ?? ',',
  };
}
export const escape = (token: string): string =>
  token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** `1,234` is a GROUPED integer under en-US and a decimal under it-it — the trial decides with the
 *  current culture's separators (battery `e-type-group-commit`, Windows: `1,234` → `#,##0`). */
export function isGrouped(text: string): boolean {
  const { dec, grp } = separators();
  return new RegExp(
    `^-?\\d{1,3}(?:${escape(grp)}\\d{3})+(?:${escape(dec)}\\d+)?$`,
  ).test(text);
}

/** Decimal digits the typed text carries, counted after the culture's decimal separator. */
export function decimals(text: string): number {
  const { dec } = separators();
  const clean = text.replace(/\s+$/, '').replace(/%$/, '');
  const at = clean.lastIndexOf(dec);
  if (at < 0) return 0;
  const digits = clean.slice(at + 1);
  return /^\d+$/.test(digits) ? digits.length : 0;
}

/** The culture's currency symbol (en-US `$`); the trial only recognises ITS own symbol. */
export function currencySymbol(): string {
  // CurrencySymbol is the legacy capitalized property of the open culture record.
  const format = CultureManager.getCultureInfo(CultureManager.culture())
    ?.NumberFormat as { CurrencySymbol?: string } | undefined;
  return format?.CurrencySymbol ?? '$';
}
