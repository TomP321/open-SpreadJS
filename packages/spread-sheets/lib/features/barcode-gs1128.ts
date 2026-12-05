import {
  CODE128_FNC1,
  CODE128_CODE_B,
  CODE128_CODE_C,
  code128Finish,
} from './barcode-code128-patterns.ts';
import { code128BValue } from './barcode-code128-subsets.ts';
/**
 * GS1-128 (ISO/IEC 15417 with the GS1 encodation rules): Start C followed by
 * FNC1, digit pairs in subset C, an FNC1 separator after every bracketed
 * `(AI)data` group, and subset B for non-digit payload characters.
 */
export function encodeGS1128(text: string): string | null {
  const data = String(text);
  const values: number[] = [CODE128_FNC1];
  let inC = true;
  const latch = (to: 'B' | 'C'): void => {
    if (to === 'C' && !inC) values.push(CODE128_CODE_C);
    if (to === 'B' && inC) values.push(CODE128_CODE_B);
    inC = to === 'C';
  };
  const pushDigits = (digits: string): void => {
    if (!digits) return;
    if (digits.length % 2 === 1) {
      if (digits.length === 1) {
        latch('B');
        values.push(digits.charCodeAt(0) - 32);
        return;
      }
      const even = digits.length - 1;
      for (let i = 0; i + 1 < digits.length && i < even; i += 2)
        values.push(Number(digits.slice(i, i + 2)));
      latch('B');
      values.push(digits.charCodeAt(even) - 32);
      latch('C');
      return;
    }
    latch('C');
    for (let i = 0; i + 1 < digits.length; i += 2)
      values.push(Number(digits.slice(i, i + 2)));
  };
  const pushRest = (body: string): boolean => {
    let i = 0;
    while (i < body.length) {
      const digits = /^[0-9]+/.exec(body.slice(i))?.[0] ?? '';
      if (digits.length >= 4 && digits.length % 2 === 0) {
        pushDigits(digits);
        i += digits.length;
        continue;
      }
      const value = code128BValue(body[i]);
      if (value === null) return false;
      latch('B');
      values.push(value);
      i++;
    }
    return true;
  };
  if (data.includes('(')) {
    const groups = [...data.matchAll(/\((\d{2,4})\)([^()]*)/g)];
    if (!groups.length) return null;
    let covered = 0;
    for (const match of groups) {
      if (match.index !== covered) return null;
      covered += match[0].length;
      pushDigits(match[1]);
      if (!pushRest(match[2])) return null;
      values.push(CODE128_FNC1);
    }
    if (covered !== data.length) return null;
    while (values.length > 1 && values[values.length - 1] === CODE128_FNC1)
      values.pop();
    return code128Finish(105, values);
  }
  if (!pushRest(data)) return null;
  return code128Finish(105, values);
}

/** GS1-128 label (payload as entered). */
export const gs1128Label = (text: string): string => String(text);
