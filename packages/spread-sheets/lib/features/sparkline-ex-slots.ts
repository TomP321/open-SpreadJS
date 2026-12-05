import { asRecord } from '../object-access.ts';
import { ReferenceValue } from '../calc/values.ts';
import type { Args } from '../calc/evaluate.ts';
/** One evaluated formula argument list, read slot by slot. */
export interface SlotAccess {
  count(): number;
  /** Raw value of a slot; `null` when the argument is missing. */
  raw(index: number): unknown;
  /** Cell rows of a reference/array slot; `null` for a plain scalar slot. */
  rows(index: number): unknown[][] | null;
  /** Bounding rectangle of a reference slot; `null` for anything else. */
  area(
    index: number,
  ): { row: number; col: number; rowCount: number; colCount: number } | null;
  sheetName(index: number): string | undefined;
}

function isReference(value: unknown): value is ReferenceValue {
  return value instanceof Object && Array.isArray(asRecord(value).areas);
}
function isMatrix(value: unknown): value is { array: unknown[][] } {
  return value instanceof Object && Array.isArray(asRecord(value).array);
}
function referenceRows(reference: ReferenceValue): unknown[][] {
  const rows: unknown[][] = [];
  for (const area of reference.areas)
    for (let row = area.r1; row <= area.r2; row++) {
      const line: unknown[] = [];
      for (let col = area.c1; col <= area.c2; col++)
        line.push(area.sheet.getValue(row, col));
      rows.push(line);
    }
  return rows;
}
function referenceArea(
  reference: ReferenceValue,
): { row: number; col: number; rowCount: number; colCount: number } | null {
  const area = reference.areas[0];
  if (!area) return null;
  return {
    row: area.r1,
    col: area.c1,
    rowCount: area.r2 - area.r1 + 1,
    colCount: area.c2 - area.c1 + 1,
  };
}

/** Slot view over the calc engine's argument list. */
export class EngineSlots implements SlotAccess {
  constructor(private readonly args: Args) {}
  count(): number {
    return this.args.count;
  }
  raw(index: number): unknown {
    return index < this.args.count ? this.args.safe(index) : null;
  }
  rows(index: number): unknown[][] | null {
    const value = this.raw(index);
    if (isReference(value)) return referenceRows(value);
    if (isMatrix(value))
      return value.array.map((row) => (Array.isArray(row) ? row : [row]));
    return null;
  }
  area(index: number) {
    const value = this.raw(index);
    return isReference(value) ? referenceArea(value) : null;
  }
  sheetName(index: number): string | undefined {
    const value = this.raw(index);
    return isReference(value) ? value.areas[0]?.sheet.name() : undefined;
  }
}

/** Slot view over plain JavaScript values (a direct `function.evaluate(...)`). */
export class ListSlots implements SlotAccess {
  constructor(private readonly values: unknown[]) {}
  count(): number {
    return this.values.length;
  }
  raw(index: number): unknown {
    return index < this.values.length ? this.values[index] : null;
  }
  rows(index: number): unknown[][] | null {
    const value = this.raw(index);
    if (!Array.isArray(value)) return null;
    const rows: unknown[] = value;
    return rows.map((row) => {
      if (Array.isArray(row)) return row;
      return [row];
    });
  }
  area(): {
    row: number;
    col: number;
    rowCount: number;
    colCount: number;
  } | null {
    return null;
  }
  sheetName(): string | undefined {
    return undefined;
  }
}

export function scalarAt(slots: SlotAccess, index: number): unknown {
  const value = slots.raw(index);
  return isReference(value) || isMatrix(value) ? null : (value ?? null);
}
/** Values of a slot, flattened row-major (as the trial stores data ranges). */
export function flatAt(slots: SlotAccess, index: number): unknown[] {
  const rows = slots.rows(index);
  if (rows) return rows.flat();
  const value = slots.raw(index);
  return value === null || value === undefined ? [] : [value];
}
/** Range-only slots: a scalar argument contributes nothing (trial behaviour). */
export function rangeAt(slots: SlotAccess, index: number): unknown[] {
  const rows = slots.rows(index);
  return rows ? rows.flat() : [];
}
export function numericOf(values: unknown[]): number[] {
  return values.filter(
    (value): value is number =>
      typeof value === 'number' && Number.isFinite(value),
  );
}
