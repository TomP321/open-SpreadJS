import type { CalcValue } from './calc-model.ts';
export function toNumber(value: CalcValue): number {
  if (value === null || value === undefined) return 0;
  if (typeof value === 'number') return value;
  if (typeof value === 'boolean') return value ? 1 : 0;
  const n = Number(value);
  return Number.isFinite(n) ? n : NaN;
}
export function looseEqual(a: CalcValue, b: CalcValue): boolean {
  if (typeof a === 'number' || typeof b === 'number')
    return toNumber(a) === toNumber(b);
  return String(a ?? '').toLowerCase() === String(b ?? '').toLowerCase();
}

export function compareValues(a: CalcValue, b: CalcValue): number {
  if (typeof a === 'number' || typeof b === 'number')
    return toNumber(a) - toNumber(b);
  const leftText = String(a ?? ''),
    rightText = String(b ?? '');
  if (leftText < rightText) return -1;
  return leftText > rightText ? 1 : 0;
}
