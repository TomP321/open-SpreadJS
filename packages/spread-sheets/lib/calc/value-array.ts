import type { Value, ScalarValue } from './value-types.ts';

/**
 * Matrix value used by the calculation engine. Stores the supplied rows by reference;
 * rows can be ragged, and colCount is the length of the longest row.
 */
export class CalcArray {
  array: Value[][];
  constructor(array?: Value[][]) {
    this.array = array ?? [[]];
    if (!this.array.length) this.array = [[]];
  }
  get rowCount(): number {
    return this.array.length;
  }
  get colCount(): number {
    return this.array.reduce((max, row) => Math.max(max, row.length), 0);
  }
  /** Read a zero-based matrix position; missing positions return null. */
  at(row: number, col: number): ScalarValue {
    const value = this.array[row]?.[col];
    // Legacy array entries are exposed unchanged, including non-scalar payloads.
    return value === undefined ? null : (value as ScalarValue);
  }
}

export function isArray(value: unknown): value is CalcArray {
  return value instanceof CalcArray;
}
