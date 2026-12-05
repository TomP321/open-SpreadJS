import type { CellData } from '../sheet-common.ts';

function encodeCell(cell: CellData | undefined): string {
  return JSON.stringify(cell ?? null);
}

export interface CellChange {
  row: number;
  col: number;
  before?: CellData;
  after?: CellData;
}

/** Cell-level data-model diff between two snapshots. */
export function diffSnapshots(
  before: Map<string, CellData>,
  after: Map<string, CellData>,
): CellChange[] {
  const changes: CellChange[] = [];
  for (const key of new Set([...before.keys(), ...after.keys()])) {
    const previousCell = before.get(key),
      nextCell = after.get(key);
    if (encodeCell(previousCell) === encodeCell(nextCell)) continue;
    const comma = key.indexOf(',');
    const row = Number(key.slice(0, comma)),
      col = Number(key.slice(comma + 1));
    changes.push({
      row,
      col,
      ...(previousCell ? { before: previousCell } : {}),
      ...(nextCell ? { after: nextCell } : {}),
    });
  }
  return changes;
}
