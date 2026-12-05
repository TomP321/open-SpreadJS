import { raise } from '../evaluate.ts';
import { ErrorCode } from '../values.ts';

const ROMAN_VALUES: [number, string][] = [
  [1000, 'M'],
  [900, 'CM'],
  [500, 'D'],
  [400, 'CD'],
  [100, 'C'],
  [90, 'XC'],
  [50, 'L'],
  [40, 'XL'],
  [10, 'X'],
  [9, 'IX'],
  [5, 'V'],
  [4, 'IV'],
  [1, 'I'],
];

export function toRoman(value: number): string {
  let remaining = Math.trunc(value);
  let result = '';
  for (const [amount, symbol] of ROMAN_VALUES) {
    while (remaining >= amount) {
      result += symbol;
      remaining -= amount;
    }
  }
  return result;
}

const ROMAN_REVERSE: Record<string, number> = {
  I: 1,
  V: 5,
  X: 10,
  L: 50,
  C: 100,
  D: 500,
  M: 1000,
};

export function fromRoman(text: string): number {
  const upper = text.toUpperCase();
  if (!/^[IVXLCDM]+$/.test(upper)) raise(ErrorCode.value);
  let result = 0;
  for (let index = 0; index < upper.length; index++) {
    const current = ROMAN_REVERSE[upper[index]!]!;
    const next = ROMAN_REVERSE[upper[index + 1] ?? ''] ?? 0;
    result += current < next ? -current : current;
  }
  return result;
}
