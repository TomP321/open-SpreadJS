import {
  CODE128_CODE_A,
  CODE128_CODE_B,
  CODE128_CODE_C,
  code128Finish,
} from './barcode-code128-patterns.ts';
import {
  code128AValue,
  code128BValue,
  code128DigitRun,
  code128PlainValues,
} from './barcode-code128-subsets.ts';
/**
 * Automatic subset selection per the standard's compression guidance: subset C
 * for leading even digit runs of 4+, interior even runs of 6+ and trailing even
 * runs of 4+; subset A when control characters occur, otherwise B.
 */
function code128Encode(
  text: string,
): { start: number; values: number[] } | null {
  const chars = [...text];
  if (!chars.length) return null;
  let needsA = false;
  for (const char of chars) if (char.charCodeAt(0) < 32) needsA = true;
  const base: 'A' | 'B' = needsA ? 'A' : 'B';
  const start = needsA ? 103 : 104;
  const values: number[] = [];
  let i = 0;
  const lead = code128DigitRun(chars, 0);
  if (lead === chars.length && lead % 2 === 0 && lead >= 2) {
    for (; i < chars.length; i += 2)
      values.push(Number(chars[i] + chars[i + 1]));
    return { start: 105, values };
  }
  if (lead >= 4 && lead % 2 === 0) {
    for (; i < lead; i += 2) values.push(Number(chars[i] + chars[i + 1]));
    values.push(base === 'A' ? CODE128_CODE_A : CODE128_CODE_B);
    if (!code128PlainValues(chars, i, base, values)) return null;
    return { start: 105, values };
  }
  while (i < chars.length) {
    const run = code128DigitRun(chars, i);
    const atEnd = i + run === chars.length;
    if (run % 2 === 0 && run >= (atEnd ? 4 : 6)) {
      values.push(CODE128_CODE_C);
      for (let k = 0; k < run; k += 2)
        values.push(Number(chars[i + k] + chars[i + k + 1]));
      i += run;
      if (i < chars.length)
        values.push(base === 'A' ? CODE128_CODE_A : CODE128_CODE_B);
      continue;
    }
    if (run >= 5 && !atEnd && (run - 1) % 2 === 0 && run - 1 >= 4) {
      // Odd run in the middle: leave the first digit plain, then use C.
      const char = chars[i];
      // A nonempty digit run guarantees that the digit has a value in both subsets.
      values.push(
        (base === 'A' ? code128AValue(char) : code128BValue(char)) as number,
      );
      i++;
      values.push(CODE128_CODE_C);
      for (let k = 0; k < run - 1; k += 2)
        values.push(Number(chars[i + k] + chars[i + k + 1]));
      i += run - 1;
      if (i < chars.length)
        values.push(base === 'A' ? CODE128_CODE_A : CODE128_CODE_B);
      continue;
    }
    const before = values.length;
    if (!code128PlainValues(chars, i, base, values)) {
      if (values.length !== before) return null;
      return null;
    }
    break;
  }
  return { start, values };
}

/** Code 128 module string with automatic A/B/C subsets; null for bad input. */
export function encodeCODE128(text: string): string | null {
  const plan = code128Encode(String(text));
  if (!plan || !plan.values.length) return null;
  return code128Finish(plan.start, plan.values);
}
/** Code 128 label (payload as entered). */
export const code128Label = (text: string): string => String(text);
