import { Slicer } from './slicer.ts';
import { PivotTableItemSlicer, PivotTableTimelineSlicer } from './pivot-slicer.ts';
import type { JsonRecord } from '../../serialization.ts';
import { ensureData } from './collection-lookup.ts';
import type { SlicerCollection } from './collection.ts';
import type { CollectionState } from './collection-state.ts';

export function slicerCollectionFromJSON(receiver: SlicerCollection, list: unknown): void {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as CollectionState;
  state.clear();
  for (const raw of Array.isArray(list) ? list : []) {
    const json = raw as JsonRecord;
    const type = String(json.type ?? 'table');
    if (type === 'pivot' || type === 'timeline') {
      // The trial keeps the pivot binding + selection in the workbook-level
      // `slicerCaches` section; the sheet entry only carries geometry/state.
      const caches = state.sheet.parent?._pendingPivotSlicerCaches as JsonRecord[] | undefined;
      const cache = Array.isArray(caches)
        ? caches.find(item => String(item.name) === String(json.slicerCacheName ?? ''))
        : undefined;
      const names = (Array.isArray(json.pivotTableNames) ? json.pivotTableNames : [json.pivotTableName])
        .map(String).filter(name => name && name !== 'undefined');
      if (cache && Array.isArray(cache.pivotTables))
        names.push(...(cache.pivotTables as JsonRecord[]).map(t => String(t.name)));
      const ptName = names[0] ?? '';
      const cacheName = String(json.slicerCacheName ?? '');
      let column = String(json.columnName
        ?? (cache && cache.sourceName ? String(cache.sourceName)
          : cacheName.startsWith('SlicerCache_') ? cacheName.slice('SlicerCache_'.length)
            : json.captionName ?? ''));
      if (cache && type === 'timeline' && String(cache.name ?? '').startsWith('NativeTimelineCache_'))
        column = String(cache.sourceName ?? column);
      const timeline = type === 'timeline';
      const slicer = timeline
        ? new PivotTableTimelineSlicer(String(json.name ?? 'pivotTimeline1'))
        : new PivotTableItemSlicer(String(json.name ?? 'pivotSlicer1'));
      slicer._bindPivot(state.sheet, ptName, column);
      slicer.fromJSON(json);
      if (cache) {
        slicer.customProps.pivotTables = (Array.isArray(cache.pivotTables) ? cache.pivotTables : [])
          .map(t => String((t as JsonRecord).name));
        if (cache.sortOrder !== undefined) slicer.customProps.sortState = Number(cache.sortOrder);
        for (const key of ['showNoDataItems', 'showNoDataItemsInLast', 'visuallyNoDataItems'])
          if (cache[key] !== undefined) slicer.customProps[key] = !!cache[key];
        if (!timeline && Array.isArray(cache.items)) {
          const selected = (cache.items as JsonRecord[])
            .filter(item => item.s !== false).map(item => Number(item.x));
          if (selected.length && selected.length < (cache.items as unknown[]).length)
            slicer._restoreSelection(selected);
        }
      }
      state.items.push(slicer);
      slicer._captureAnchors();
      continue;
    }
    const table = state.sheet.tables.findByName(String(json.tableName ?? '')) ?? state.sheet.tables.all()[0];
    const cacheName = String(json.slicerCacheName ?? '');
    const column = String(json.columnName ?? (cacheName.startsWith('TableSlicer_') ? cacheName.slice('TableSlicer_'.length) : json.captionName ?? ''));
    const slicer = new Slicer(String(json.name ?? 'slicer1'));
    slicer._bindSheet(state.sheet);
    if (table) slicer.bindData(ensureData(table), column);
    slicer.fromJSON(json);
    state.items.push(slicer);
    slicer._captureAnchors();
  }
}
