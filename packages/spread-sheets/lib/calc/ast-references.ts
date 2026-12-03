import type { AstNode } from './ast-union.ts';

export interface RefNode {
  kind: 'ref';
  sheet?: string;
  r1: number;
  c1: number;
  r2: number;
  c2: number;
  /** Relative flags for R1C1 references (and name base translation). */
  r1Rel: boolean;
  c1Rel: boolean;
  r2Rel: boolean;
  c2Rel: boolean;
  /** `$` markers for rendering. */
  r1Abs: boolean;
  c1Abs: boolean;
  r2Abs: boolean;
  c2Abs: boolean;
  wholeRow?: boolean;
  wholeCol?: boolean;
  /** True when written with an explicit colon (`A1:A1`). */
  range?: boolean;
  /** TASK 146 (`qualifyFormulaRefs` for a workbook-scoped name): render the reference with the
   *  trial's dangling `!` (no sheet token can be emitted for the empty owner). */
  bare?: boolean;
  /**
   * The reference addresses another workbook (`[Book1.xlsx]Sheet1!A1`).
   * `name` is the workbook file name, `path` its path prefix (`''` for the bare
   * form) and `sheet` the sheet name written inside that workbook.
   */
  external?: { name: string; path: string; sheet: string };
  /** R1C1 row-only / column-only reference (`R1`, `C1`). */
  rowOnly?: boolean;
  colOnly?: boolean;
  /** R1C1 mode was used to write this reference. */
  r1c1?: boolean;
  /** Resolved reference cache (engine internal). */
  _cache?: { sheet: unknown; rows: number; cols: number; value: unknown };
}

export interface RangeNode {
  kind: 'range';
  start: AstNode;
  end: AstNode;
}

export interface UnionNode {
  kind: 'union';
  parts: AstNode[];
}

export interface IntersectNode {
  kind: 'intersect';
  left: AstNode;
  right: AstNode;
}

export interface SpillNode {
  kind: 'spill';
  ref: AstNode;
}

export interface StructuredNode {
  kind: 'structured';
  table: string;
  spec: string;
}
