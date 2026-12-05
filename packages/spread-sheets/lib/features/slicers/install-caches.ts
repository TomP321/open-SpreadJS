import type { Workbook } from '../../workbook.ts';
import { TableSlicerData } from './table-data.ts';
import type { JsonRecord } from '../../serialization.ts';
import type { Worksheet } from '../../worksheet.ts';
import { asRecord } from '../../object-access.ts';

/** Trial: sortState / showNoDataItems / showNoDataItemsInLast / visuallyNoDataItems
 *  are persisted in the workbook-level tableSlicerCaches, not on the slicer. */
export function applySlicerCaches(
  workbook: Workbook,
  json: JsonRecord | undefined,
): void {
  const caches: unknown[] = Array.isArray(json?.tableSlicerCaches)
    ? json.tableSlicerCaches
    : [];
  if (!caches.length) return;
  const byCacheName = new Map(
    caches.map((cache) => [
      String(asRecord(cache).name ?? ''),
      asRecord(cache),
    ]),
  );
  // The private workbook sheet list is read directly to retain order and sparse slots.
  const sheets = (asRecord(workbook).sheets as Worksheet[] | undefined) ?? [];
  for (const sheet of sheets) {
    for (const slicer of sheet?.slicers?.all() ?? []) {
      const cache = byCacheName.get(slicer.nameInFormula());
      if (!cache) continue;
      if (typeof cache.sortOrder === 'number')
        slicer.customProps.sortState = cache.sortOrder;
      if (typeof cache.showNoDataItems === 'boolean')
        slicer.customProps.showNoDataItems = cache.showNoDataItems;
      if (typeof cache.showNoDataItemsInLast === 'boolean')
        slicer.customProps.showNoDataItemsInLast = cache.showNoDataItemsInLast;
      if (typeof cache.visuallyNoDataItems === 'boolean')
        slicer.customProps.visuallyNoDataItems = cache.visuallyNoDataItems;
    }
  }
}

/** Trial parity: each table gets an opaque id referenced by its slicer cache. */
function slicerTableId(table: object): string {
  const holder = asRecord(table);
  // The opaque id is assigned below, but preexisting ids are returned verbatim.
  if (holder._slicerTableId) return holder._slicerTableId as string;
  // Structural host tables may supply the optional name getter.
  const name = String((table as { name: () => string }).name?.() ?? '');
  let hash = 2166136261;
  for (const ch of name + ':' + Math.random().toString(36).slice(2)) {
    hash ^= ch.charCodeAt(0);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  const alphabet =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let id = '';
  let value = hash;
  while (id.length < 8) {
    id += alphabet[value % 62];
    value = Math.imul(value, 1103515245) + 12345;
    value >>>= 0;
  }
  holder._slicerTableId = id;
  return id;
}

export function collectSlicerCaches(workbook: Workbook): JsonRecord[] {
  const out: JsonRecord[] = [];
  const seen = new Set<string>();
  // The private workbook sheet list is read directly to retain order and sparse slots.
  const sheets = (asRecord(workbook).sheets as Worksheet[] | undefined) ?? [];
  for (const sheet of sheets) {
    if (!sheet) continue;
    for (const slicer of sheet.slicers?.all() ?? []) {
      // `tableSlicerCaches` covers table slicers only; pivot slicers/timelines
      // serialize into the workbook `slicerCaches` section instead (trial).
      if (!(slicer.slicerData instanceof TableSlicerData)) continue;
      const name = slicer.nameInFormula();
      if (seen.has(name)) continue;
      seen.add(name);
      const table = (
        slicer.slicerData instanceof TableSlicerData ? slicer.slicerData : null
      )?.getTable();
      const tableId = table ? slicerTableId(table) : '';
      out.push({
        name,
        sourceName: slicer.sourceName(),
        tableName: table ? String(table.name()) : '',
        tableId,
        columnName: slicer.columnName(),
        sortOrder: Number(slicer.sortState()),
        showNoDataItems: slicer.showNoDataItems() !== false,
        showNoDataItemsInLast: slicer.showNoDataItemsInLast() !== false,
        visuallyNoDataItems: slicer.visuallyNoDataItems() !== false,
      });
    }
  }
  return out;
}
