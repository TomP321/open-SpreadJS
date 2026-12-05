import type { Value, ScalarValue } from './value-types.ts';

/**
 * Valore matriciale usato dal motore di calcolo. Memorizza le righe fornite per riferimento;
 * le righe possono avere lunghezze diverse e colCount è la lunghezza della riga più lunga.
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
  /** Legge una posizione della matrice con indici a partire da zero; le posizioni mancanti restituiscono null. */
  at(row: number, col: number): ScalarValue {
    const value = this.array[row]?.[col];
    // Legacy array entries are exposed unchanged, including non-scalar payloads.
    return value === undefined ? null : (value as ScalarValue);
  }
}

export function isArray(value: unknown): value is CalcArray {
  return value instanceof CalcArray;
}
