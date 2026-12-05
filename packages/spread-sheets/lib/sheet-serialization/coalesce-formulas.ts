import type { JsonRecord } from '../serialization.ts';
import { canonicalPattern } from './formula-translation.ts';

/**
 * Rewrite the serialised `dataTable` in place: group equal relative patterns
 * and return the sheet's `sharedFormulas` record, or `undefined` when no
 * group has two or more members.
 */
export function coalesceSharedFormulas(
  table: JsonRecord,
): JsonRecord | undefined {
  interface Group {
    text: string;
    baseRow: number;
    baseColumn: number;
    lastRow: number;
    lastColumn: number;
    cells: { row: number; col: number }[];
  }
  const groups = new Map<string, Group>();
  const rowKeys = Object.keys(table).sort((a, b) => Number(a) - Number(b));
  for (const r of rowKeys) {
    // The dataTable row and cell nodes have dynamic numeric keys in the JSON record.
    const rowNode = table[r] as JsonRecord | undefined;
    if (!rowNode) continue;
    for (const c of Object.keys(rowNode).sort(
      (x, y) => Number(x) - Number(y),
    )) {
      // Every present cell is a serialized record; absent cells remain undefined.
      const node = rowNode[c] as JsonRecord | undefined;
      if (!node || typeof node.formula !== 'string' || node.arrayInfo) continue;
      const pattern = canonicalPattern(node.formula, Number(r), Number(c));
      if (pattern === null) continue;
      let group = groups.get(pattern);
      if (!group)
        groups.set(
          pattern,
          (group = {
            text: node.formula,
            baseRow: Number(r),
            baseColumn: Number(c),
            lastRow: Number(r),
            lastColumn: Number(c),
            cells: [],
          }),
        );
      group.cells.push({ row: Number(r), col: Number(c) });
      group.lastRow = Math.max(group.lastRow, Number(r));
      group.lastColumn = Math.max(group.lastColumn, Number(c));
    }
  }
  let shared: JsonRecord | undefined;
  let si = 0;
  for (const group of groups.values()) {
    if (group.cells.length < 2) continue;
    shared ??= {};
    for (const cell of group.cells) {
      // These coordinates were collected from existing row and cell records above.
      const rowNode = table[String(cell.row)] as JsonRecord;
      (rowNode[String(cell.col)] as JsonRecord).formula = { si };
    }
    shared[String(si)] = {
      formula: group.text,
      baseRow: group.baseRow,
      baseColumn: group.baseColumn,
      lastRow: group.lastRow,
      lastColumn: group.lastColumn,
    };
    si += 1;
  }
  if (shared) shared.nextIndex = si;
  return shared;
}
