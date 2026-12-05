import type { ISlicerRangeConditional, SlicerCell } from './types.ts';

export const cellValue = (cell: SlicerCell): unknown =>
  cell !== null &&
  typeof cell === 'object' &&
  !(cell instanceof Date) &&
  'value' in cell
    ? cell.value
    : cell;

export const cellText = (cell: SlicerCell): string =>
  cell !== null &&
  typeof cell === 'object' &&
  !(cell instanceof Date) &&
  'text' in cell
    ? String(cell.text ?? '')
    : valueToText(cell);

function valueToText(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) return shortDate(value);
  return String(value);
}

export function shortDate(date: Date): string {
  return `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`;
}

export const asNumber = (value: unknown): number | null => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (
    typeof value === 'string' &&
    value.trim() !== '' &&
    !Number.isNaN(Number(value))
  )
    return Number(value);
  return null;
};

export function inRange(
  value: unknown,
  range: ISlicerRangeConditional,
): boolean {
  const number = asNumber(value);
  if (number === null) return false;
  const min = typeof range.min === 'number' ? range.min : -Infinity;
  const max = typeof range.max === 'number' ? range.max : Infinity;
  return number >= min && number <= max;
}
