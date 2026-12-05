import { ColumnValueGrid } from './column-value-grid.ts';
import { mergeOrdered } from './merge-ordered.ts';
import { shiftGrid } from './shift-grid.ts';

interface RowValueBlock {
  columns: Uint32Array;
  tags: Uint8Array;
  values?: Float64Array;
  other?: Map<number, unknown>;
  used: number;
}
/** One packed primary slot per touched row; extra columns use dense column blocks. */
export class ValueGrid {
  private pages = new Map<number, RowValueBlock>();
  private overflow = new ColumnValueGrid();
  private length = 0;
  private lastPage = -1;
  private lastBlock?: RowValueBlock;
  get size(): number {
    return this.length + this.overflow.size;
  }
  private block(row: number, create = false): RowValueBlock | undefined {
    const page = Math.floor(row / 1024);
    if (page === this.lastPage && this.lastBlock) return this.lastBlock;
    let block = this.pages.get(page);
    if (!block && create)
      this.pages.set(
        page,
        (block = {
          columns: new Uint32Array(1024),
          tags: new Uint8Array(1024),
          used: 0,
        }),
      );
    this.lastPage = page;
    this.lastBlock = block;
    return block;
  }
  has(row: number, col: number): boolean {
    const block = this.block(row),
      i = row % 1024;
    return block?.columns[i] === col + 1
      ? !!block.tags[i]
      : this.overflow.has(row, col);
  }
  get(row: number, col: number): unknown {
    const block = this.block(row),
      i = row % 1024;
    if (block?.columns[i] !== col + 1) return this.overflow.get(row, col);
    const tag = block.tags[i];
    switch (tag) {
      case 1:
        return block.values![i];
      case 2:
        return null;
      case 4:
        return block.other?.get(i);
      default:
        return undefined;
    }
  }
  set(row: number, col: number, value: unknown): void {
    const block = this.block(row, true)!,
      i = row % 1024;
    if (
      col >= 0xffffffff ||
      (!block.columns[i] && this.overflow.has(row, col)) ||
      (block.columns[i] && block.columns[i] !== col + 1)
    ) {
      this.overflow.set(row, col, value);
      return;
    }
    block.columns[i] = col + 1;
    if (!block.tags[i]) {
      this.length++;
      block.used++;
    }
    if (block.tags[i] === 4) block.other?.delete(i);
    switch (true) {
      case typeof value === 'number':
        block.tags[i] = 1;
        (block.values ??= new Float64Array(1024))[i] = value;
        break;
      case value === null:
        block.tags[i] = 2;
        break;
      case value === undefined:
        block.tags[i] = 3;
        break;
      default:
        block.tags[i] = 4;
        (block.other ??= new Map()).set(i, value);
    }
  }
  delete(row: number, col: number): void {
    const block = this.block(row),
      i = row % 1024;
    if (block?.columns[i] !== col + 1) {
      this.overflow.delete(row, col);
      return;
    }
    if (!block.tags[i]) return;
    block.tags[i] = 0;
    block.other?.delete(i);
    this.length--;
    block.used--;
    if (!block.used) {
      this.pages.delete(Math.floor(row / 1024));
      this.lastBlock = undefined;
    }
  }
  *entries(): IterableIterator<[number, number, unknown]> {
    for (const [page, block] of [...this.pages])
      for (let i = 0; i < 1024; i++)
        if (block.tags[i]) {
          const tag = block.tags[i];
          let value: unknown;
          switch (tag) {
            case 1:
              value = block.values![i];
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
          yield [page * 1024 + i, block.columns[i] - 1, value];
        }
    yield* this.overflow.entries();
  }
  /** TASK 145: allocation-free `entries()` traversal (see `SparseGrid.forEach`). */
  forEach(onEntry: (row: number, col: number, value: unknown) => void): void {
    for (const [page, block] of this.pages)
      for (let i = 0; i < 1024; i++) {
        const tag = block.tags[i];
        if (tag) {
          let value: unknown;
          switch (tag) {
            case 1:
              value = block.values![i];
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
          onEntry(page * 1024 + i, block.columns[i] - 1, value);
        }
      }
    this.overflow.forEach(onEntry);
  }
  /** Ordered (row, col) traversal: the primary-slot stream merged with the overflow stream. */
  *orderedEntries(
    reverse = false,
  ): IterableIterator<[number, number, unknown]> {
    const sign = reverse ? -1 : 1;
    yield* mergeOrdered(
      this.primaryStream(reverse),
      this.overflow.orderedEntries(reverse),
      sign,
    );
  }
  private *primaryStream(
    reverse: boolean,
  ): IterableIterator<[number, number, unknown]> {
    const sign = reverse ? -1 : 1;
    const pages = [...this.pages.keys()].sort((a, b) => sign * (a - b));
    for (const page of pages) {
      const block = this.pages.get(page);
      if (!block) continue;
      for (let i = reverse ? 1023 : 0; reverse ? i >= 0 : i < 1024; i += sign) {
        const tag = block.tags[i];
        if (!tag) continue;
        let value: unknown;
        switch (tag) {
          case 1:
            value = block.values![i];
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
        yield [page * 1024 + i, block.columns[i] - 1, value];
      }
    }
  }
  clear(): void {
    this.pages.clear();
    this.overflow.clear();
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
