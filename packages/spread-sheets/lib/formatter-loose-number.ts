import { digitCore } from './formatter-culture-pattern.ts';

/**
 * TASK 116 (measured on the trial, `#]##0[00`-style probes included): the trial accepts group
 * placeholders that the SSF engine rejects — `0,00` (1 234.5 -> "1,235"), `0,000` (1.2345 ->
 * "0,001"), `#,##` ("1,235"), `#,##0,00` ("1,235"), `0,00%` (0.1899 -> "019%"),
 * `0,00.00` ("1,234.50"). Its rule: every digit placeholder of the integer part counts, a `0`
 * forces a leading zero, groups separate every three digits, and the fractional part keeps its
 * own `0` placeholders (a comma inside it counts as extra decimal places). Used only as a
 * fallback when SSF rejects the section, so SSF-shaped formats are untouched.
 */
export function looseNumberText(section: string, value: number): string | null {
  const core = digitCore(section);
  if (!core) return null;
  const text = core.text;
  const point = text.indexOf('.');
  const intPart = point < 0 ? text : text.slice(0, point);
  const decPart = point < 0 ? '' : text.slice(point + 1).replace(/[.,]/g, '');
  if (!intPart.includes(',') && !intPart.includes('.')) return null;
  const minInt = (intPart.match(/0/g) ?? []).length;
  const grouped = intPart.includes(',') || intPart.includes('.');
  const decimals = (decPart.match(/0/g) ?? []).length;
  const percent =
    /%/.test(section.slice(core.index + text.length)) || /%/.test(text);
  const scaled = Math.abs(value) * (percent ? 100 : 1);
  const fixed = scaled.toFixed(decimals);
  const [int0, frac] = fixed.split('.');
  let int = int0;
  if (minInt > int.length) int = int.padStart(minInt, '0');
  if (grouped) int = int.replace(/\B(?=(\d{3})+(?!\B))/g, ',');
  const tail = section.slice(core.index + text.length);
  return (
    section.slice(0, core.index) + int + (decimals ? '.' + frac : '') + tail
  );
}

/** One dev warning per unparsable pattern (a broken code must not spam every repaint). */
const warnedFormats = new Set<string>();
export function warnUnparsable(format: string): void {
  if (warnedFormats.has(format)) return;
  warnedFormats.add(format);
  console.warn(
    `Sheetsmith: NotImplemented: GeneralFormatter format ${format} — the value is shown the General way.`,
  );
}
