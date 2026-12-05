import type { Worksheet } from '../model.ts';
import type { CalcEngine } from './engine.ts';

export interface EngineSheetIdentityMethods {
  sheetId(sheet: Worksheet): number;
  key(sheet: Worksheet, row: number, col: number): string;
  keyFor(sheetId: number, row: number, col: number): string;
  sheetChanged(sheet: Worksheet): void;
  /** Invalidates cached name expressions and recalculates dependents. */
  namesChanged(): void;
}

export const engineSheetIdentityMethods: EngineSheetIdentityMethods &
  ThisType<CalcEngine> = {
  sheetId(sheet: Worksheet): number {
    let id = this.sheetIds.get(sheet);
    if (!id) this.sheetIds.set(sheet, (id = this.nextSheetId++));
    if (!this.bySheet.has(id)) {
      this.bySheet.set(id, new Map());
      this.rowBuckets.set(id, new Map());
      this.longRanges.set(id, []);
    }
    return id;
  },

  key(sheet: Worksheet, row: number, col: number): string {
    return `${this.sheetId(sheet)}:${row}:${col}`;
  },

  keyFor(sheetId: number, row: number, col: number): string {
    return `${sheetId}:${row}:${col}`;
  },

  sheetChanged(sheet: Worksheet): void {
    this.sheetId(sheet);
  },

  namesChanged(): void {
    this.nameCache.clear();
    this.rebuildFormulas(true);
  },
};
