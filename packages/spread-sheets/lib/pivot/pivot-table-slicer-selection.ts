import type { PivotTableState } from './pivot-table-state.ts';
export const pivotSlicerSelectionMethods = {
  /** @internal applies an item-slicer selection (null = everything selected).
   *  Like the trial, the selection ALSO surfaces as the field's text label
   *  filter (serialize().fieldsInfo, `items[].hidden` in the pivot JSON); the
   *  filter we manage is marked so a user-set dropdown filter is not clobbered. */
  _setSlicerSelection(fieldName: string, keys: readonly string[] | null): void {
    const model = this._ensureFieldModel(fieldName);
    if (!model) return;
    const set = keys === null ? null : new Set(keys);
    model.slicerItems = set;
    const allCount = this._cacheItemCount(model.sourceName);
    const filtered = set !== null && set.size < allCount ? set : null;
    if (model.area !== -1) {
      // The label-filter payload has a private slicer ownership flag absent from the public filter type.
      const managed = (
        model.labelFilter as { slicerManaged?: boolean } | undefined
      )?.slicerManaged;
      if (filtered) {
        const index = this.cache.fieldIndex.get(model.sourceName);
        const list =
          index === undefined
            ? []
            : this.cache.fields[index]!.items.filter((item) =>
                filtered.has(item),
              );
        const managedFilter: NonNullable<typeof model.labelFilter> & {
          slicerManaged: boolean;
        } = {
          kind: 'text',
          textItem: { list, isAll: false },
          slicerManaged: true,
        };
        model.labelFilter = managedFilter;
      } else if (managed) delete model.labelFilter;
    }
    this._apply();
  },
  _cacheItemCount(sourceName: string): number {
    const index = this.cache.fieldIndex.get(sourceName);
    return index === undefined ? 0 : this.cache.fields[index]!.items.length;
  },
  /** @internal applies a timeline date range in cache keys (null = no filter). */
  _setTimelineSelection(
    fieldName: string,
    range: { from: string; to: string } | null,
  ): void {
    const model = this._ensureFieldModel(fieldName);
    if (!model) return;
    model.timelineRange = range;
    this._apply();
  },
} satisfies ThisType<PivotTableState>;
export interface PivotSlicerSelectionApi {
  /** @internal applies an item-slicer selection (null = everything selected).
   *  Like the trial, the selection ALSO surfaces as the field's text label
   *  filter (serialize().fieldsInfo, `items[].hidden` in the pivot JSON); the
   *  filter we manage is marked so a user-set dropdown filter is not clobbered. */
  _setSlicerSelection(fieldName: string, keys: readonly string[] | null): void;
  /** @internal applies a timeline date range in cache keys (null = no filter). */
  _setTimelineSelection(
    fieldName: string,
    range: { from: string; to: string } | null,
  ): void;
}
