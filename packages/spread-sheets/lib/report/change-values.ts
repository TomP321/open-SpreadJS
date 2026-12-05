import type { ChangeState } from './change-state.ts';
import type { Rule, Field, Cell } from './change-types.ts';

export const empty = (value: unknown): boolean =>
  value === null || value === undefined || value === '';
export const sigOf = (values: Map<string, unknown>): string =>
  [...values]
    .map(([name, value]) => `${name}=${JSON.stringify(value)}`)
    .join('&');

function address(formula: string): [number, number] | undefined {
  const match = /^\$?([A-Z]+)\$?(\d+)$/i.exec(formula);
  if (!match) return undefined;
  const col =
    [...match[1]!.toUpperCase()].reduce(
      (sum, char) => sum * 26 + char.charCodeAt(0) - 64,
      0,
    ) - 1;
  return [Number(match[2]) - 1, col];
}

export function primaryValues(
  this: ChangeState,
  row: number,
  rule: Rule,
): Map<string, unknown> {
  const values = new Map<string, unknown>();
  const fields = rule.fields.filter((field) => field.isPrimary);
  if (!fields.length || !this.resolve) return values;
  const ref = this.resolve(row, fields, false);
  if (!ref) return values;
  for (const field of fields) {
    const cell = ref.cells.find((item) => item.field === field.dbColumnName);
    const value =
      cell && !empty(cell.value)
        ? cell.value
        : ref.covering.get(field.dbColumnName);
    if (!cell || empty(value)) return new Map();
    values.set(field.dbColumnName, value);
  }
  return values;
}

export function recordCells(
  this: ChangeState,
  row: number,
  fields: Field[],
): Map<string, Cell> {
  const resolved = new Map<string, Cell>();
  if (this.resolve) {
    const ref = this.resolve(row, fields, false);
    if (ref) for (const cell of ref.cells) resolved.set(cell.field, cell);
  }
  if (!resolved.size) {
    for (const field of fields) {
      const pos = address(field.formula);
      if (!pos) continue; // an expression formula binds no report cell (trial e14)
      resolved.set(field.dbColumnName, {
        field: field.dbColumnName,
        row,
        col: pos[1],
        value: this.sheet.getValue(row, pos[1]),
      });
    }
  }
  return resolved;
}
