import { shiftGrid } from './shift-grid.ts';

/** Column chunks allocate only touched blocks; tags distinguish holes, NaN and null. */
export class ColumnValueGrid {
  private columns = new Map<
    number,
    Map<
      number,
      {
        values: Float64Array;
        tags: Uint8Array;
        other?: Map<number, unknown>;
        used: number;
      }
    >
  >();
  private length = 0;
  private lastCol = -1;
  private lastChunk = -1;
  private lastBlock?: {
    values: Float64Array;
    tags: Uint8Array;
    other?: Map<number, unknown>;
    used: number;
  };
  get size(): number {
    return this.length;
  }
  private block(row: number, col: number, create = false) {
    const chunk = Math.floor(row / 1024);
    if (col === this.lastCol && chunk === this.lastChunk && this.lastBlock)
      return this.lastBlock;
    let column = this.columns.get(col);
    if (!column && create) this.columns.set(col, (column = new Map()));
    let block = column?.get(chunk);
    if (!block && create)
      column!.set(
        chunk,
        (block = {
          values: new Float64Array(1024),
          tags: new Uint8Array(1024),
          used: 0,
        }),
      );
    this.lastCol = col;
    this.lastChunk = chunk;
    this.lastBlock = block;
    return block;
  }
  has(row: number, col: number): boolean {
    return !!this.block(row, col)?.tags[row % 1024];
  }
  get(row: number, col: number): unknown {
    const block = this.block(row, col),
      index = row % 1024;
    const tag = block?.tags[index];
    switch (tag) {
      case 1:
        return block!.values[index];
      case 2:
        return null;
      case 4:
        return block!.other?.get(index);
      default:
        return undefined;
    }
  }
  set(row: number, col: number, value: unknown): void {
    const block = this.block(row, col, true)!,
      index = row % 1024;
    if (!block.tags[index]) {
      block.used++;
      this.length++;
    }
    if (block.tags[index] === 4) block.other?.delete(index);
    switch (true) {
      case typeof value === 'number':
        block.tags[index] = 1;
        block.values[index] = value;
        break;
      case value === null:
        block.tags[index] = 2;
        break;
      case value === undefined:
        block.tags[index] = 3;
        break;
      default:
        block.tags[index] = 4;
        (block.other ??= new Map()).set(index, value);
    }
  }
  delete(row: number, col: number): void {
    const block = this.block(row, col),
      index = row % 1024;
    if (!block?.tags[index]) return;
    block.tags[index] = 0;
    block.other?.delete(index);
    block.used--;
    this.length--;
    if (!block.used) {
      const column = this.columns.get(col)!;
      column.delete(Math.floor(row / 1024));
      if (!column.size) this.columns.delete(col);
      this.lastBlock = undefined;
    }
  }
  *entries(): IterableIterator<[number, number, unknown]> {
    for (const [col, column] of [...this.columns])
      for (const [chunk, block] of [...column])
        for (let i = 0; i < 1024; i++)
          if (block.tags[i]) {
            const tag = block.tags[i];
            let value: unknown;
            switch (tag) {
              case 1:
                value = block.values[i];
                break;
              case 2:
                value = null;
                break;
              case 4:
                value = block.other?.get(i);
                break;
              default:
                value = undefined;
            }
            yield [chunk * 1024 + i, col, value];
          }
  }
  /** TASK 145: allocation-free `entries()` traversal (see `SparseGrid.forEach`). */
  forEach(onEntry: (row: number, col: number, value: unknown) => void): void {
    for (const [col, column] of this.columns)
      for (const [chunk, block] of column)
        for (let i = 0; i < 1024; i++) {
          const tag = block.tags[i];
          if (tag) {
            let value: unknown;
            switch (tag) {
              case 1:
                value = block.values[i];
                break;
              case 2:
                value = null;
                break;
              case 4:
                value = block.other?.get(i);
                break;
              default:
                value = undefined;
            }
            onEntry(chunk * 1024 + i, col, value);
          }
        }
  }
  /** Row-major ordered traversal: scan aligned 1024-row windows across the touched columns. */
  *orderedEntries(
    reverse = false,
  ): IterableIterator<[number, number, unknown]> {
    const sign = reverse ? -1 : 1;
    const cols = [...this.columns.keys()].sort((a, b) => sign * (a - b));
    if (!cols.length) return;
    const chunkSet = new Set<number>();
    for (const col of cols)
      for (const chunk of this.columns.get(col)!.keys()) chunkSet.add(chunk);
    const chunks = [...chunkSet].sort((a, b) => sign * (a - b));
    for (const chunk of chunks) {
      const active = cols
        .map((col) => ({ col, block: this.columns.get(col)!.get(chunk) }))
        .filter((entry) => entry.block && entry.block.used);
      if (!active.length) continue;
      for (let i = reverse ? 1023 : 0; reverse ? i >= 0 : i < 1024; i += sign)
        for (const { col, block } of active) {
          const tag = block!.tags[i];
          if (!tag) continue;
          let value: unknown;
          switch (tag) {
            case 1:
              value = block!.values[i];
              break;
            case 2:
              value = null;
              break;
            case 4:
              value = block!.other?.get(i);
              break;
            default:
              value = undefined;
          }
          yield [chunk * 1024 + i, col, value];
        }
    }
  }
  clear(): void {
    this.columns.clear();
    this.length = 0;
    this.lastBlock = undefined;
  }
  shift(
    axis: 'row' | 'col',
    index: number,
    count: number,
    remove: boolean,
    crossStart = Number.NEGATIVE_INFINITY,
    crossEnd = Number.POSITIVE_INFINITY,
  ): void {
    shiftGrid(this, axis, index, count, remove, crossStart, crossEnd);
  }
}
