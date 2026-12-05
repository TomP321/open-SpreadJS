import { PivotDataType } from './types.ts';
import { usDateFromKey } from './pivot-table-json-utils.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotSlicerItemsMethods = {
  // ------------------------------------------------------- pivot slicers (TASK 42 item 4)

  /** @internal distinct (cache key, display text) pairs for a slicer over a field. */
  _slicerFieldItems(fieldName: string): { key: string; text: string }[] {
    const index = this.cache.fieldIndex.get(fieldName);
    if (index === undefined) return [];
    const field = this.cache.fields[index]!;
    return field.items.map((key) => ({
      key,
      text:
        field.dataType === PivotDataType.date
          ? String(usDateFromKey(key))
          : key,
    }));
  },
  /** @internal timeline data: sorted unique date times (ms) of a date field. */
  _timelineDates(fieldName: string): number[] {
    const index = this.cache.fieldIndex.get(fieldName);
    if (index === undefined) return [];
    const out: number[] = [];
    for (const key of this.cache.fields[index]!.items) {
      const time = Number(key);
      if (Number.isFinite(time)) out.push(time);
    }
    return out.sort((a, b) => a - b);
  },
} satisfies ThisType<PivotTableState>;
export interface PivotSlicerItemsApi {
  /** @internal distinct (cache key, display text) pairs for a slicer over a field. */
  _slicerFieldItems(fieldName: string): { key: string; text: string }[];
  /** @internal timeline data: sorted unique date times (ms) of a date field. */
  _timelineDates(fieldName: string): number[];
}
