import { instanceProperties } from './not-implemented.ts';

/**
 * Oggetto che descrive un rettangolo di celle con indici di riga/colonna da zero e relative quantità.
 * Una coordinata pari a -1 indica l’intero asse. A differenza di CellRange, non modifica il foglio.
 */
export class Range {
  constructor(
    public row = 0,
    public col = 0,
    public rowCount = 1,
    public colCount = 1,
  ) {}
  contains(row: number, col: number, rowCount = 1, colCount = 1): boolean {
    return (
      (this.row === -1 ||
        (row >= this.row && row + rowCount <= this.row + this.rowCount)) &&
      (this.col === -1 ||
        (col >= this.col && col + colCount <= this.col + this.colCount))
    );
  }
  containsRange(range: Range): boolean {
    return this.contains(range.row, range.col, range.rowCount, range.colCount);
  }
  equals(range: Range): boolean {
    return (
      !!range &&
      ['row', 'col', 'rowCount', 'colCount'].every(
        (k) => this[k as keyof Range] === range[k as keyof Range],
      )
    );
  }
  /** Restituisce l’intersezione, espandendo gli interi assi secondo le dimensioni passate, oppure null se non si sovrappongono. */
  getIntersect(
    range: Range,
    maxRowCount: number,
    maxColumnCount: number,
  ): Range | null {
    const a = this.normalized(maxRowCount, maxColumnCount),
      b = range.normalized(maxRowCount, maxColumnCount);
    const r = Math.max(a.row, b.row),
      c = Math.max(a.col, b.col);
    const rc = Math.min(a.row + a.rowCount, b.row + b.rowCount) - r,
      cc = Math.min(a.col + a.colCount, b.col + b.colCount) - c;
    return rc > 0 && cc > 0 ? new Range(r, c, rc, cc) : null;
  }
  intersect(
    row: number,
    col: number,
    rowCount: number,
    colCount: number,
  ): boolean {
    return !!this.getIntersect(
      new Range(row, col, rowCount, colCount),
      Number.MAX_SAFE_INTEGER,
      Number.MAX_SAFE_INTEGER,
    );
  }
  /** Restituisce un intervallo traslato, con x in colonne e y in righe; gli interi assi non cambiano. */
  offset(x: number, y: number): Range {
    return new Range(
      this.row === -1 ? -1 : this.row + y,
      this.col === -1 ? -1 : this.col + x,
      this.rowCount,
      this.colCount,
    );
  }
  /** Restituisce il rettangolo che racchiude entrambi gli intervalli, preservando gli indicatori di intero asse. */
  union(range: Range): Range {
    const r = Math.min(this.row, range.row),
      c = Math.min(this.col, range.col);
    return new Range(
      r,
      c,
      r === -1
        ? -1
        : Math.max(this.row + this.rowCount, range.row + range.rowCount) - r,
      c === -1
        ? -1
        : Math.max(this.col + this.colCount, range.col + range.colCount) - c,
    );
  }
  normalized(rows: number, columns: number): Range {
    return new Range(
      this.row < 0 ? 0 : this.row,
      this.col < 0 ? 0 : this.col,
      this.row < 0 ? rows : this.rowCount,
      this.col < 0 ? columns : this.colCount,
    );
  }
}
instanceProperties(Range, 'row', 'col', 'rowCount', 'colCount');
