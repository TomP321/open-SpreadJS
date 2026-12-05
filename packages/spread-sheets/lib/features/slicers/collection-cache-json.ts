import type { JsonRecord } from '../../serialization.ts';
import type { SlicerCollection } from './collection.ts';
import type { CollectionState } from './collection-state.ts';

export function slicerCollectionToPivotCachesJSON(
  receiver: SlicerCollection,
): JsonRecord[] {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as CollectionState;
  const out: JsonRecord[] = [];
  const tabId =
    (state.sheet.parent?.getSheetIndex?.(state.sheet.name()) ?? 0) + 1;
  for (const item of state.items) {
    // Only pivot slicer subclasses expose this optional serialization hook.
    const toCache = (
      item as { _toCacheJSON?(tabId: number): JsonRecord | null }
    )._toCacheJSON;
    if (typeof toCache !== 'function') continue;
    const entry = toCache.call(item, tabId);
    if (entry) out.push(entry);
  }
  return out;
}
