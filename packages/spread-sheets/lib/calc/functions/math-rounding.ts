import { normalizeNumber } from '../values.ts';

export function roundValue(
  value: number,
  digits: number,
  mode: 'half' | 'up' | 'down',
): number {
  if (!Number.isFinite(value)) return value;
  const shift = Math.pow(10, digits);
  const scaled = Number((Math.abs(value) * shift).toPrecision(15));
  let rounded: number;
  if (mode === 'half') rounded = Math.floor(scaled + 0.5);
  else if (mode === 'up') rounded = Math.ceil(scaled);
  else rounded = Math.floor(scaled);
  const sign = value < 0 ? -1 : 1;
  return normalizeNumber((sign * rounded) / shift);
}

export function roundParity(value: number, even: boolean): number {
  const sign = value < 0 ? -1 : 1;
  const absolute = Math.abs(value);
  let result = Math.ceil(absolute);
  if (even) {
    if (result % 2 !== 0) result += 1;
  } else if (result % 2 === 0) result += 1;
  return sign * result;
}
