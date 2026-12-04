import type { CalcEngine } from './engine.ts';

export function indexFormula(engine: CalcEngine, sheetId: number, row: number, col: number, key: string): void {
    // Inlined single-slot index insert (hot in bulk formula registration).
    let columns = engine.formulaColumns.get(sheetId);
    if (!columns) engine.formulaColumns.set(sheetId, (columns = new Map()));
    const existingCol = columns.get(col);
    if (existingCol === undefined) columns.set(col, key);
    else if (typeof existingCol === 'string') {
      if (existingCol !== key) columns.set(col, new Set([existingCol, key]));
    } else existingCol.add(key);
    let rows = engine.formulaRows.get(sheetId);
    if (!rows) engine.formulaRows.set(sheetId, (rows = new Map()));
    const existingRow = rows.get(row);
    if (existingRow === undefined) rows.set(row, key);
    else if (typeof existingRow === 'string') {
      if (existingRow !== key) rows.set(row, new Set([existingRow, key]));
    } else existingRow.add(key);
}

export function unindexFormula(engine: CalcEngine, sheetId: number, row: number, col: number, key: string): void {
    removeFromIndex(engine.formulaColumns.get(sheetId), col, key);
    removeFromIndex(engine.formulaRows.get(sheetId), row, key);
}

function removeFromIndex(index: Map<number, string | Set<string>> | undefined, slot: number, key: string): void {
    if (!index) return;
    const existing = index.get(slot);
    if (existing === undefined) return;
    if (typeof existing === 'string') {
      if (existing === key) index.delete(slot);
      return;
    }
    existing.delete(key);
    if (existing.size === 1) {
      const [only] = existing;
      index.set(slot, only!);
    } else if (!existing.size) index.delete(slot);
}

/**
 * Iterates one slot of a `string | Set<string>` index. A lone key is stored as
 * the plain string; a naive `for..of` over that union would iterate its
 * characters, so every consumer goes through here.
 */
export function forEachIndexEntry(entry: string | Set<string> | undefined, visit: (key: string) => void): void {
    if (entry === undefined) return;
    if (typeof entry === 'string') visit(entry);
    else for (const key of entry) visit(key);
}
