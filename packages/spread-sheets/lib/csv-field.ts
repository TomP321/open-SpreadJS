import { CultureInfo, CultureManager } from './culture.ts';
import { GeneralFormatter } from './formatter.ts';

/** The culture separators the CSV reader interprets field text with (trial: it-IT `3,14` → 3.14). */
function csvCulture(): CultureInfo {
  return (
    CultureManager.getCultureInfo(CultureManager.culture()) ??
    CultureManager.getCultureInfo('en-us')
  );
}

/** Digits directly after the culture's decimal separator in a numeric field text. */
function hasFractionDigits(text: string, decimal: string): boolean {
  const at = text.lastIndexOf(decimal);
  return (
    at >= 0 &&
    new RegExp(`^\\d+$`).test(
      text.slice(at + decimal.length).replace(/\s+$/, ''),
    )
  );
}

/**
 * The value the trial stores for one CSV field, using the format engine. Numeric
 * fields that carry the culture's group separator, a percent sign or an exponent get
 * the number format the trial gives the cell (`.probe/t128-probe4.json`: `-15%` → `0%`,
 * `12,50%` → `0.00%` → `12,50%`, `1.234` → `#,##0`, `12.345,678` → `#,##0.00` →
 * `12.345,68`, `1e3` → `0.00E+00`); plain decimals (`123,4`) stay `General`.
 */
export function parseCsvField(text: string): {
  value: unknown;
  format?: string;
} {
  const value = new GeneralFormatter('General').parse(text);
  if (typeof value !== 'number' || !Number.isFinite(value)) return { value };
  const trimmed = text.trim();
  const {
    numberGroupSeparator: group = ',',
    numberDecimalSeparator: decimal = '.',
  } = csvCulture().NumberFormat;
  const percent = /%$/.test(trimmed);
  const core = percent ? trimmed.slice(0, -1).trim() : trimmed;
  const grouped = Boolean(group) && core.includes(group);
  const fraction = hasFractionDigits(core, decimal);
  // Trial (`1.234%` → value 12.34 text `1234%`, `.probe/t128-probe7.json`): percent cells never
  // group; the format only tracks the fraction digits (none → `0%`, any → `0.00%`).
  if (percent) return { value, format: fraction ? '0.00%' : '0%' };
  if (/^[+-]?(\d+\.?\d*|\.\d+)[eE][+-]?\d+$/.test(core))
    return { value, format: '0.00E+00' };
  if (grouped) return { value, format: fraction ? '#,##0.00' : '#,##0' };
  return { value };
}
