import { PivotDataType, SortType } from './types.ts';
import type { PivotCache } from './cache.ts';
import type { PivotFieldModel } from './engine-model.ts';
/** Sort items: default ascending (numbers numerically), otherwise per sortInfo. */
export function sortItems(
  cache: PivotCache,
  field: PivotFieldModel,
  items: string[],
): string[] {
  const info = field.sortInfo;
  const out = items.slice();
  if (info?.customSortList) {
    const order = new Map(info.customSortList.map((x, i) => [String(x), i]));
    out.sort(
      (a, b) =>
        (order.get(a) ?? Number.MAX_SAFE_INTEGER) -
        (order.get(b) ?? Number.MAX_SAFE_INTEGER),
    );
    return out;
  }
  if (info?.customSortCallback) {
    // Callback results are publicly unknown[]; preserve them without string coercion.
    try {
      return info.customSortCallback(out.slice(), {
        sortType: info.sortType ?? SortType.asc,
      }) as string[];
    } catch {
      /* fall through to the standard comparison */
    }
  }
  const descending = info?.sortType === SortType.desc;
  if (info?.sortValueFieldName) {
    // value-based sorting is applied by the caller through `valuesOf`
    return descending ? out.slice().reverse() : out;
  }
  const numeric =
    cache.fieldIndex.get(field.sourceName) != null &&
    cache.fields[cache.fieldIndex.get(field.sourceName)!].dataType ===
      PivotDataType.number;
  out.sort((a, b) => {
    if (numeric) return Number(a) - Number(b);
    const an = Number(a),
      bn = Number(b);
    if (Number.isFinite(an) && Number.isFinite(bn)) return an - bn;
    if (a < b) return -1;
    return a > b ? 1 : 0;
  });
  if (descending) out.reverse();
  return out;
}
