import { Range } from '../primitives.ts';
import type { Worksheet } from '../worksheet.ts';
import { notImplemented } from '../not-implemented.ts';

import type { IDataProvider, IDataRangeOptions, DataRangeRecord } from './data-range-types.ts';
import { DataRange } from './data-range.ts';
import { loadDataRanges } from './data-range-load.ts';

export class DataRangeManager {
  private ranges = new Map<string, DataRange>();
  private loaded = false;

  constructor(private sheet: Worksheet) {}

  add(
    name: string,
    dataProvider: IDataProvider | string,
    range: Range | { row: number, col: number, rowCount: number, colCount: number },
    options?: Partial<IDataRangeOptions>,
  ): DataRange {
    this._ensureLoaded();
    if (typeof dataProvider === 'string')
      notImplemented('DataRange.DataRangeManager.add(string dataProvider)');
    const key = String(name);
    const created = new DataRange(key, dataProvider, range, options);
    this.ranges.set(key, created); // duplicate names replace (trial keeps one entry)
    created.repaint();
    this._syncJSON();
    return created;
  }

  all(): DataRange[] {
    this._ensureLoaded();
    return [...this.ranges.values()];
  }

  get(name: string): DataRange | undefined {
    this._ensureLoaded();
    return this.ranges.get(String(name));
  }

  remove(name: string): void {
    this._ensureLoaded();
    const range = this.ranges.get(String(name));
    if (!range) return; // trial: unknown names are a silent no-op
    (range.dataProvider as { onDestroy?: () => void } | undefined)?.onDestroy?.();
    this.ranges.delete(String(name));
    this._syncJSON();
  }

  clear(): void {
    this._ensureLoaded();
    for (const range of this.ranges.values())
      (range.dataProvider as { onDestroy?: () => void } | undefined)?.onDestroy?.();
    this.ranges.clear();
    this._syncJSON();
  }

  toJSON(): DataRangeRecord[] {
    this._ensureLoaded();
    return [...this.ranges.values()].map((range) => range._toRecord());
  }

  fromJSON(json: unknown): void {
    this.ranges.clear();
    if (!Array.isArray(json)) return;
    loadDataRanges(json, this);
    this.loaded = true;
    this.sheet._dataRangesActive = this.ranges.size > 0;
  }

  // --- sheet wiring -------------------------------------------------------------
  /** Value layer: a covered cell answers its provider shadow value. */
  _valueAt(row: number, col: number): { found: boolean, value?: unknown } {
    if (!this.loaded && !this.ranges.size && !this.sheet.extraJSON.dataRanges) return { found: false };
    this._ensureLoaded();
    for (const range of this.ranges.values()) {
      const hit = range._valueAt(row, col);
      if (hit.found) return hit;
    }
    return { found: false };
  }

  /** A direct model write inside a data range is dropped by the trial. */
  _blocksWrite(row: number, col: number): boolean {
    if (!this.ranges.size) return false;
    for (const range of this.ranges.values()) if (range._covers(row, col)) return true;
    return false;
  }

  /** Blocked writes invalidate the shadow so the next read re-asks the provider. */
  _invalidate(row: number, col: number): void {
    for (const range of this.ranges.values())
      if (range._covers(row, col)) range._dropShadow(row, col);
  }

  private _syncJSON(): void {
    this.sheet._dataRangesActive = this.ranges.size > 0;
    if (this.ranges.size) this.sheet.extraJSON.dataRanges = this.toJSON();
    else delete this.sheet.extraJSON.dataRanges;
  }

  private _ensureLoaded(): void {
    if (this.loaded) return;
    this.loaded = true;
    const stored = this.sheet.extraJSON.dataRanges;
    if (Array.isArray(stored)) this.fromJSON(stored);
  }
}
