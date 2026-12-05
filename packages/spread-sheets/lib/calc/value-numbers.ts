// ---------------------------------------------------------------------------
// Numbers, dates and text
// ---------------------------------------------------------------------------

/** Rounds a double to 15 significant digits, matching the reference display precision. */
export function normalizeNumber(value: number): number {
  if (!Number.isFinite(value) || value === 0) return value;
  // Integers below 1e15 are exact at SpreadJS's 15 significant digits.
  if (Number.isInteger(value) && Math.abs(value) < 1e15) return value;
  return Number(value.toPrecision(15));
}

function scientificText(precision: string): string {
  const [mantissa, exponent = '0'] = precision.split('e');
  const trimmed = mantissa!.includes('.')
    ? mantissa!.replace(/0+$/, '').replace(/\.$/, '')
    : mantissa!;
  const digits = Number(exponent);
  return `${trimmed}E${digits >= 0 ? '+' : '-'}${Math.abs(digits)}`;
}

/** Expands a `toPrecision` result that uses exponent notation into plain digits. */
function expandExponential(precision: string): string {
  const match = /^(-?)(\d+)(?:\.(\d+))?e([+-]\d+)$/.exec(precision);
  if (!match) return precision;
  const sign = match[1]!;
  const digits = match[2]! + (match[3] ?? '');
  const exponent = Number(match[4]!);
  const point = match[2]!.length + exponent;
  let text: string;
  if (point <= 0) text = '0.' + '0'.repeat(-point) + digits;
  else if (point >= digits.length)
    text = digits + '0'.repeat(point - digits.length);
  else text = digits.slice(0, point) + '.' + digits.slice(point);
  return sign + text;
}

/** Text form of a number as used by `&`, CONCAT and TEXT(...,"General"). */
export function numberToText(value: number): string {
  if (Number.isNaN(value)) return 'NaN';
  if (!Number.isFinite(value)) return value > 0 ? 'Infinity' : '-Infinity';
  if (value === 0) return '0';
  const abs = Math.abs(value);
  const precision = value.toPrecision(15);
  // SpreadJS keeps plain notation for [1e-18, 1e20) unless the expanded form
  // would need more than 18 decimal places.
  if (abs >= 1e20 || abs < 1e-18) return scientificText(precision);
  let plain = expandExponential(precision);
  if (plain.includes('.')) plain = plain.replace(/0+$/, '').replace(/\.$/, '');
  const decimals = plain.includes('.') ? plain.split('.')[1]!.length : 0;
  if (decimals > 18) return scientificText(precision);
  return plain;
}

/** Parses a numeric string the way the reference component coerces text in arithmetic. */
export function parseNumberText(text: string): number | undefined {
  let value = text.trim();
  if (!value) return undefined;
  let negative = false;
  if (value.startsWith('(') && value.endsWith(')')) {
    negative = true;
    value = value.slice(1, -1).trim();
  }
  value = value.replace(/^([+-]?)\s*([$€£¥])/, '$1');
  let percent = false;
  if (value.endsWith('%')) {
    percent = true;
    value = value.slice(0, -1).trim();
  }
  // Thousands separators: groups of three digits.
  if (/^[+-]?\d{1,3}(,\d{3})+(\.\d*)?$/.test(value))
    value = value.replace(/,/g, '');
  if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(value)) return undefined;
  let result = Number(value);
  if (negative) result = -result;
  if (percent) result /= 100;
  return result;
}
