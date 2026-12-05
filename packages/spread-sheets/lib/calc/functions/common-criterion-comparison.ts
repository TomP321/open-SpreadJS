import { ScalarValue } from '../evaluate.ts';
import {
  dateToSerial,
  parseNumberText,
  CalcError,
  compareText,
  numberToText,
} from '../values.ts';

export function equalsLiteral(
  value: ScalarValue,
  target: number | boolean,
): boolean {
  if (value === null) return target === 0 || target === false;
  if (typeof value === 'number') return value === target;
  if (typeof value === 'boolean') {
    // TASK 124 (measured): a boolean cell counts as 1/0 against a numeric criterion
    // (COUNTIF(B1:C3,1) -> 1 counting TRUE) but not the reverse (COUNTIF(A1:A3,TRUE) -> 0).
    if (typeof target === 'number') return (value ? 1 : 0) === target;
    return value === target;
  }
  if (value instanceof Date) return dateToSerial(value) === target;
  if (typeof value === 'string') {
    const parsed = parseNumberText(value);
    if (parsed !== undefined && typeof target === 'number')
      return parsed === target;
    if (typeof target === 'boolean')
      return value.toUpperCase() === (target ? 'TRUE' : 'FALSE');
  }
  return false;
}

export function compareValueToTarget(
  value: ScalarValue,
  target: ScalarValue,
  op: string = '=',
): number | undefined {
  if (value instanceof CalcError) return undefined;
  if (target === null) {
    if (value === null) return 0;
    if (typeof value === 'string') return value === '' ? 0 : 1;
    return 1;
  }
  if (value === null) {
    if (typeof target === 'number') {
      if (0 === target) return 0;
      return 0 < target ? -1 : 1;
    }
    if (typeof target === 'string') return 0;
    if (typeof target === 'boolean') {
      const numericTarget = target ? 1 : 0;
      return 0 < numericTarget ? -1 : 1;
    }
    return undefined;
  }
  if (typeof target === 'number') {
    if (typeof value === 'number') {
      if (value === target) return 0;
      return value < target ? -1 : 1;
    }
    if (value instanceof Date) {
      const num = dateToSerial(value);
      if (num === target) return 0;
      return num < target ? -1 : 1;
    }
    if (typeof value === 'boolean') return 1;
    if (typeof value === 'string') {
      if (op === '=' || op === '<>') {
        const parsed = parseNumberText(value);
        if (parsed !== undefined) {
          if (parsed === target) return 0;
          return parsed < target ? -1 : 1;
        }
        return 1;
      }
      return 1;
    }
    return undefined;
  }
  if (typeof target === 'string') {
    if (typeof value === 'string') return compareText(value, target);
    if (typeof value === 'number')
      return compareText(numberToText(value), target);
    if (typeof value === 'boolean')
      return compareText(value ? 'TRUE' : 'FALSE', target);
    return undefined;
  }
  if (typeof target === 'boolean') {
    if (typeof value === 'boolean') {
      if (value === target) return 0;
      return value ? 1 : -1;
    }
    if (typeof value === 'number' || value instanceof Date) return -1;
    if (typeof value === 'string') return 1;
    return undefined;
  }
  return undefined;
}
