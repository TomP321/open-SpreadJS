import { type EvaluatorState } from './evaluate-state.ts';
import { RefNode } from './parser.ts';
import { Value, error, ErrorCode, ScalarValue } from './values.ts';
import { ExternalRangeArray } from './evaluate-intersection.ts';

/**
   * Values of a range in another workbook (`=[Book1.xlsx]Sheet1!A1:B2`).
   * A sheet whose values were never loaded answers `#REF!` like the trial;
   * inside a loaded sheet a cell the payload did not mention reads as 0.
   */
export function resolveExternalRef(this: EvaluatorState, node: RefNode): Value {
    const external = node.external!;
    const values = this.host.externalValues?.(external.name, external.sheet);
    if (!values) return error(ErrorCode.ref);
    let r1 = node.wholeCol || node.colOnly ? 0 : node.r1;
    let r2 = node.wholeCol || node.colOnly ? 0 : node.r2;
    let c1 = node.wholeRow || node.rowOnly ? 0 : node.c1;
    let c2 = node.wholeRow || node.rowOnly ? 0 : node.c2;
    if (node.wholeCol || node.colOnly) for (const row of values.keys()) { r1 = Math.min(r1, row); r2 = Math.max(r2, row); }
    if (node.wholeRow || node.rowOnly)
      for (const cells of values.values()) for (const col of cells.keys()) { c1 = Math.min(c1, col); c2 = Math.max(c2, col); }
    const rows: ScalarValue[][] = [];
    for (let row = r1; row <= r2; row++) {
      const line: ScalarValue[] = [];
      for (let col = c1; col <= c2; col++) {
        const value = values.get(row)?.get(col);
        // External workbook payloads are passed through unchanged; only absent cells become 0.
        line.push(value === undefined ? 0 : (value as ScalarValue));
      }
      rows.push(line);
    }
    if (rows.length === 1 && rows[0]!.length === 1) return rows[0]![0]!;
    return new ExternalRangeArray({ r1, c1, r2, c2 }, rows);
  }
