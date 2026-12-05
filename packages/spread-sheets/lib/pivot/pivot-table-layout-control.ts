import type { PivotTableState } from './pivot-table-state.ts';
export const pivotLayoutControlMethods = {
  autoFitColumn(): void {
    if (!this.layoutModel || !this.sheet.setColumnWidth) return;
    const maxCol = this.col + this.layoutModel.colCount;
    const width = (text: string): number =>
      Math.min(400, Math.max(40, Math.round(String(text).length * 7.2 + 12)));
    for (let col = this.col; col < maxCol; col++) {
      let best = 0;
      for (const cell of this.layoutModel.cells)
        if (cell.col === col - this.col) {
          const size = cell.text !== undefined ? width(cell.text) : 48;
          if (size > best) best = size;
        }
      if (best > 0) this.sheet.setColumnWidth(col, best);
    }
  },
  suspendLayout(): void {
    this.suspendCount++;
  },
  resumeLayout(): void {
    if (this.suspendCount > 0) this.suspendCount--;
    if (this.suspendCount === 0 && this._stale) {
      this._stale = false;
      this._apply();
    }
  },
  /** @internal anchor position (grid coordinates). */
  _position(): { row: number; col: number } {
    return { row: this.row, col: this.col };
  },
  /** @internal workbook cache id (trial `pivotCaches` numbering). */
  _setCacheId(id: number): void {
    this.cacheId = String(id);
  },
} satisfies ThisType<PivotTableState>;
export interface PivotLayoutControlApi {
  /** Stima in pixel la larghezza delle colonne di output dal testo renderizzato; modifica la larghezza delle colonne del foglio. */
  autoFitColumn(): void;
  /** Aggiunge una sospensione del layout; bilancia ogni chiamata con resumeLayout. */
  suspendLayout(): void;
  /** Rilascia una sospensione e applica il layout in attesa al rilascio dell'ultima sospensione. */
  resumeLayout(): void;
  /** @internal anchor position (grid coordinates). */
  _position(): { row: number; col: number };
  /** @internal workbook cache id (trial `pivotCaches` numbering). */
  _setCacheId(id: number): void;
}
