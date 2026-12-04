import { type Table } from './table-model.ts';

export function tableGetDirtyRows(table: Table): { row: number; originalItem: unknown; item: unknown }[] {
    const records = table.boundRecords();
    if (!records || !table.sheet) return [];
    // TASK 132 (trial `t132-q`): the dirty entries follow their RECORDS through
    // table row inserts/deletes — enumerate the snapshots, not the sheet grid.
    return [...table._dirtyOriginals.keys()]
      .filter((index) => index < records.length)
      .sort((a, b) => a - b)
      .map((index) => {
        const record = records[index];
        return { row: index, originalItem: table._dirtyOriginals.get(index) ?? record ?? null, item: record ?? null };
      });
  }

export function tableShiftDirtyRows(table: Table, index: number, amount: number, remove: boolean): void {
    if (!amount) return;
    const end = index + amount;
    const next = new Map<number, object>();
    for (const [key, value] of table._dirtyOriginals) {
      if (remove) {
        if (key >= index && key < end) continue;
        next.set(key >= end ? key - amount : key, value);
      } else {
        next.set(key >= index ? key + amount : key, value);
      }
    }
    table._dirtyOriginals.clear();
    for (const [key, value] of next) table._dirtyOriginals.set(key, value);
  }

export function tableClearPendingChanges(table: Table): void {
    table._dirtyOriginals.clear();
    if (!table.sheet) return;
    const data = table.dataRange();
    for (const [r, c] of table.sheet.dirty.entries()) if (data.contains(r, c)) table.sheet.dirty.set(r, c, undefined);
  }
