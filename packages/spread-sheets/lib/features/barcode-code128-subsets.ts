import { CODE128_SHIFT } from './barcode-code128-patterns.ts';
const isDigit = (char: string): boolean => char >= '0' && char <= '9';

/** Code set A: controls 0..31 map to 64..95, printable 32..95 map to 0..63. */
export const code128AValue = (char: string): number | null => {
  const code = char.charCodeAt(0);
  if (code < 32) return code + 64;
  if (code <= 95) return code - 32;
  return null;
};
/** Code set B: printable ASCII 32..127 map to 0..95. */
export const code128BValue = (char: string): number | null => {
  const code = char.charCodeAt(0);
  if (code >= 32 && code <= 127) return code - 32;
  return null;
};

export const code128DigitRun = (chars: string[], from: number): number => {
  let count = 0;
  while (from + count < chars.length && isDigit(chars[from + count])) count++;
  return count;
};

/** Emit chars[i..] in subset A or B; SHIFT when a single symbol needs the other. */
export function code128PlainValues(
  chars: string[],
  i: number,
  set: 'A' | 'B',
  values: number[],
): boolean {
  for (; i < chars.length; i++) {
    const char = chars[i];
    const value = set === 'A' ? code128AValue(char) : code128BValue(char);
    if (value !== null) values.push(value);
    else {
      const shifted = set === 'A' ? code128BValue(char) : code128AValue(char);
      if (shifted === null) return false;
      values.push(CODE128_SHIFT, shifted);
    }
  }
  return true;
}
