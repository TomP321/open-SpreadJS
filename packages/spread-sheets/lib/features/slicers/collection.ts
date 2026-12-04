/**
 * SlicerCollection: `worksheet.slicers`. Creates table slicers bound to a
 * table column (pivot/timeline slicers are declared but stay NotImplemented
 * until the pivot feature lands), keeps the name map and (de)serialises the
 * `slicers` sheet-JSON section.
 */
import { installSlicers } from './install.ts';
import { Slicer } from './slicer.ts';
import { slicerShapeEntry } from './shapes-section.ts';
import type { Worksheet } from '../../worksheet.ts';
import type { JsonRecord } from '../../serialization.ts';
import { matchesTable } from './collection-lookup.ts';
import { slicerCollectionAdd, slicerCollectionAddPivot } from './collection-factory.ts';
import { slicerCollectionFromJSON } from './collection-json.ts';
import { slicerCollectionToPivotCachesJSON } from './collection-cache-json.ts';
import { slicerCollectionOnCellChanged, slicerCollectionRefreshForTables } from './collection-table-updates.ts';

export class SlicerCollection {
  private items: Slicer[] = [];
  constructor(private sheet: Worksheet) {
    // Every Workbook creates its sheets through this constructor, so by the
    // first construction the renderer/workbook modules are fully evaluated and
    // the deferred hooks (paint wrapper, customSlicerThemes) can be wired.
    installSlicers();
  }

  add(slicerName: string, targetName: string, itemName: string,
    style?: unknown, type?: unknown): Slicer {
    return slicerCollectionAdd(this, slicerName, targetName, itemName, style, type);
  }

  private addPivot(slicerName: string, ptName: string, field: string,
    style: unknown, timeline: boolean): Slicer {
    return slicerCollectionAddPivot(this, slicerName, ptName, field, style, timeline);
  }

  all(targetName?: string, itemName?: string): Slicer[] {
    if (targetName === undefined && itemName === undefined) return [...this.items];
    return this.items.filter(slicer =>
      (targetName === undefined || matchesTable(slicer, targetName)) &&
      (itemName === undefined || slicer.columnName() === itemName));
  }

  get(name: string): Slicer | undefined {
    return this.items.find(item => item.name() === name);
  }

  remove(name: string): void {
    const item = this.get(name);
    if (!item) return;
    item._dispose();
    this.items = this.items.filter(slicer => slicer !== item);
    this.sheet._view()?.schedule();
  }

  clear(): void {
    for (const item of this.items) item._dispose();
    this.items = [];
    this.sheet._view()?.schedule();
  }

  _rename(previous: string, next: string): void {
    void previous;
    void next;
  }

  _disposeAll(): void {
    this.clear();
  }

  toJSON(): JsonRecord[] {
    return this.items.map(item => item.toJSON());
  }

  fromJSON(list: unknown): void {
    slicerCollectionFromJSON(this, list);
  }

  /** Renderer hook: paint every slicer of this sheet. */
  _paint(view: import('../../rendering.ts').WorkbookRenderer): void {
    for (const item of this.items) item._renderSlicer(view);
  }

  /** Trial shape: each pivot slicer also writes a workbook `slicerCaches` entry. */
  _toPivotCachesJSON(): JsonRecord[] {
    return slicerCollectionToPivotCachesJSON(this);
  }

  /** Notify every bound data model about a cell edit inside one of its tables. */
  _onCellChanged(row: number, col: number): void {
    slicerCollectionOnCellChanged(this, row, col);
  }

  /** Table structure changed: drop slicers whose table is gone, refresh the rest. */
  _refreshForTables(): void {
    slicerCollectionRefreshForTables(this);
  }

  _count(): number { return this.items.length; }

  /** Trial parity: each slicer is also registered as a shapeType-6 worksheet shape. */
  _toShapesJSON(): JsonRecord[] {
    return this.items.map((item, index) => slicerShapeEntry(item, index));
  }
}

export { ensureData } from './collection-lookup.ts';
