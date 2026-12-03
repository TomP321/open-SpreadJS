import type { Worksheet } from '../worksheet.ts';

/** A rectangular area on a worksheet. Bounds are inclusive, zero based. */
export interface AreaRef {
  sheet: Worksheet;
  r1: number;
  c1: number;
  r2: number;
  c2: number;
  /** Whole column reference (`A:A`); rendered without row numbers. */
  wholeCol?: boolean;
  /** Whole row reference (`1:1`); rendered without column letters. */
  wholeRow?: boolean;
  /** `$` markers used when rendering the reference back to text. */
  abs?: [boolean, boolean, boolean, boolean];
}

/** A reference value: one or more areas (union references have several). */
export class ReferenceValue {
  areas: AreaRef[];
  constructor(areas: AreaRef[]) {
    this.areas = areas;
  }
  get single(): AreaRef | undefined {
    return this.areas.length === 1 ? this.areas[0] : undefined;
  }
}

export function isReference(value: unknown): value is ReferenceValue {
  return value instanceof ReferenceValue;
}
