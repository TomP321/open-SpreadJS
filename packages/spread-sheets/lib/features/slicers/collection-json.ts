import { asRecord } from '../../object-access.ts';
import { Slicer } from './slicer.ts';
import {
  PivotTableItemSlicer,
  PivotTableTimelineSlicer,
} from './pivot-slicer.ts';
import { ensureData } from './collection-lookup.ts';
import type { SlicerCollection } from './collection.ts';
import type { CollectionState } from './collection-state.ts';

export function slicerCollectionFromJSON(
  receiver: SlicerCollection,
  list: unknown,
): void {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as CollectionState;
  state.clear();
  const records: unknown[] = Array.isArray(list) ? list : [];
  for (const raw of records) {
    const json = asRecord(raw);
    const type = String(json.type ?? 'table');
    if (type === 'pivot' || type === 'timeline') {
      // The trial keeps the pivot binding + selection in the workbook-level
      // `slicerCaches` section; the sheet entry only carries geometry/state.
      const caches = state.sheet.parent?._pendingPivotSlicerCaches;
      const cache = Array.isArray(caches)
        ? caches.find(
            (item) =>
              String(asRecord(item).name) ===
              String(json.slicerCacheName ?? ''),
          )
        : undefined;
      const cacheRecord = asRecord(cache);
      const names = (
        Array.isArray(json.pivotTableNames)
          ? json.pivotTableNames
          : [json.pivotTableName]
      )
        .map(String)
        .filter((name) => name && name !== 'undefined');
      if (cache && Array.isArray(cacheRecord.pivotTables))
        names.push(
          ...cacheRecord.pivotTables.map((item: unknown) =>
            String(asRecord(item).name),
          ),
        );
      const ptName = names[0] ?? '';
      const cacheName = String(json.slicerCacheName ?? '');
      let columnValue = json.columnName;
      if (columnValue == null) {
        if (cache && cacheRecord.sourceName)
          columnValue = String(cacheRecord.sourceName);
        else if (cacheName.startsWith('SlicerCache_'))
          columnValue = cacheName.slice('SlicerCache_'.length);
        else columnValue = json.captionName ?? '';
      }
      let column = String(columnValue);
      if (
        cache &&
        type === 'timeline' &&
        String(cacheRecord.name ?? '').startsWith('NativeTimelineCache_')
      )
        column = String(cacheRecord.sourceName ?? column);
      const timeline = type === 'timeline';
      const slicer = timeline
        ? new PivotTableTimelineSlicer(String(json.name ?? 'pivotTimeline1'))
        : new PivotTableItemSlicer(String(json.name ?? 'pivotSlicer1'));
      slicer._bindPivot(state.sheet, ptName, column);
      slicer.fromJSON(json);
      if (cache) {
        slicer.customProps.pivotTables = (
          Array.isArray(cacheRecord.pivotTables) ? cacheRecord.pivotTables : []
        ).map((item: unknown) => String(asRecord(item).name));
        if (cacheRecord.sortOrder !== undefined)
          slicer.customProps.sortState = Number(cacheRecord.sortOrder);
        for (const key of [
          'showNoDataItems',
          'showNoDataItemsInLast',
          'visuallyNoDataItems',
        ])
          if (cacheRecord[key] !== undefined)
            slicer.customProps[key] = !!cacheRecord[key];
        if (!timeline && Array.isArray(cacheRecord.items)) {
          const selected = cacheRecord.items
            .filter((item: unknown) => asRecord(item).s !== false)
            .map((item: unknown) => Number(asRecord(item).x));
          if (selected.length && selected.length < cacheRecord.items.length)
            slicer._restoreSelection(selected);
        }
      }
      state.items.push(slicer);
      slicer._captureAnchors();
      continue;
    }
    const table =
      state.sheet.tables.findByName(String(json.tableName ?? '')) ??
      state.sheet.tables.all()[0];
    const cacheName = String(json.slicerCacheName ?? '');
    const column = String(
      json.columnName ??
        (cacheName.startsWith('TableSlicer_')
          ? cacheName.slice('TableSlicer_'.length)
          : (json.captionName ?? '')),
    );
    const slicer = new Slicer(String(json.name ?? 'slicer1'));
    slicer._bindSheet(state.sheet);
    if (table) slicer.bindData(ensureData(table), column);
    slicer.fromJSON(json);
    state.items.push(slicer);
    slicer._captureAnchors();
  }
}
