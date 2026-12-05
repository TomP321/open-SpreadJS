import type { IPlotOption, IValueEncodingOption } from './types.ts';
import type { RowList } from './bound-types.ts';
import { applyFilter } from './binding-filter.ts';
import { groupBy, categoryKey } from './binding-category.ts';
import { aggregate, aggregateName } from './binding-aggregate.ts';

/** Treemap/sunburst hierarchy: category -> child -> aggregated value. */
export function bindHierarchy(
  plot: IPlotOption,
  allRows: RowList,
): Map<string, Map<string, number>> {
  const result = new Map<string, Map<string, number>>();
  const category = plot.encodings?.category;
  // Hierarchy plots use scalar field encodings; do not add runtime validation to the existing binding logic.
  const values = (plot.encodings?.values ?? []) as IValueEncodingOption[];
  const spec = values[0];
  if (!category) return result;
  const rows = applyFilter(allRows, plot.encodings?.filter);
  const topGroups = groupBy(rows, (row) => categoryKey(row, category));
  for (const [cat, topRows] of topGroups) {
    const inner = new Map<string, number>();
    const child = category.child;
    const childRows = child
      ? groupBy(topRows, (row) => categoryKey(row, child))
      : new Map<string, RowList>([['', topRows]]);
    for (const [key, bucket] of childRows)
      inner.set(
        key,
        spec
          ? aggregate(aggregateName(spec.aggregate), bucket, spec.field)
          : bucket.length,
      );
    result.set(cat, inner);
  }
  return result;
}
