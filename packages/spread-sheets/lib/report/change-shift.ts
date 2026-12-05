import type { ChangeState } from './change-state.ts';

export function shiftChanges(
  this: ChangeState,
  row: number,
  delta: 1 | -1,
): void {
  const originals = new Map<string, unknown>();
  for (const [key, value] of this.originals) {
    // Keys are written internally in row,column form.
    const [r, c] = key.split(',').map(Number) as [number, number];
    if (delta === -1 && r === row) continue;
    originals.set(`${r >= row ? r + delta : r},${c}`, value);
  }
  this.originals = originals;
  const shiftRow = (value: number): number => {
    if (delta === -1 && value === row) return -1;
    return value >= row ? value + delta : value;
  };
  for (const pending of this.pendings)
    pending.row = pending.row >= 0 ? shiftRow(pending.row) : pending.row;
  this.pendings = this.pendings.filter((pending) => pending.row >= 0);
}
