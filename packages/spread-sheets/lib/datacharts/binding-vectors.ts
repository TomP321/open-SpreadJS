import type {
  IStockValueEncodingOption,
  IRangeValueEncodingOption,
  IPlotOption,
  ICategoryEncodingOption,
  IValueEncodingOption,
} from './types.ts';
import type { BoundPlot, RowList } from './bound-types.ts';
import { groupBy, categoryKey } from './binding-category.ts';
import { sortCategories } from './binding-sort.ts';
import { aggregate } from './binding-aggregate.ts';

export function isStockEncoding(
  values: unknown,
): values is IStockValueEncodingOption[] {
  // The vector discriminator reads a structural property on a loosely typed array.
  return (
    Array.isArray(values) &&
    values.length === 1 &&
    !!(values[0] as IStockValueEncodingOption).vectors?.high
  );
}

export function isRangeEncoding(
  values: unknown,
): values is IRangeValueEncodingOption[] {
  // The vector discriminator reads a structural property on a loosely typed array.
  return (
    Array.isArray(values) &&
    values.length === 1 &&
    !!(values[0] as IRangeValueEncodingOption).vectors
  );
}

export function bindStock(
  out: BoundPlot,
  encodings: NonNullable<IPlotOption['encodings']>,
  rows: RowList,
  category: ICategoryEncodingOption | undefined,
  values: IValueEncodingOption[],
): BoundPlot {
  // Caller selected the stock path via isStockEncoding.
  const vectors = encodings.values![0] as IStockValueEncodingOption;
  const groups = groupBy(rows, (row) => categoryKey(row, category));
  const cats = sortCategories([...groups.keys()], category, groups, values);
  out.categories = cats;
  // Trial: stock vectors ignore per-field aggregates and use
  // open=first, high=max, low=min, close=last within each category.
  const pick = (spec: { field: string } | undefined, agg: number) =>
    cats.map((cat) => aggregate(agg, groups.get(cat) ?? [], spec?.field ?? ''));
  out.stock = {
    open: pick(vectors.vectors?.open, 0),
    high: pick(vectors.vectors?.high, 4),
    low: pick(vectors.vectors?.low, 5),
    close: pick(vectors.vectors?.close, 13),
  };
  out.series = [
    {
      name: '',
      points: out.stock.high.map((high) => ({ value: high, count: 1 })),
      seriesColorIndex: 0,
    },
  ];
  out.legend = [];
  return out;
}

export function bindRange(
  out: BoundPlot,
  encodings: NonNullable<IPlotOption['encodings']>,
  rows: RowList,
  category: ICategoryEncodingOption | undefined,
  values: IValueEncodingOption[],
): BoundPlot {
  // Trial (measured on the rangeColumn/rangeBar/rangeArea crops): range
  // vectors render as SUM of the vector fields (the requested aggregates
  // are ignored, like the stock vectors); the column/bar family draws
  // 0..upper and only the area family paints the lower edge.
  // Caller selected the range path via isRangeEncoding.
  const vectors = (encodings.values![0] as IRangeValueEncodingOption).vectors;
  const groups = groupBy(rows, (row) => categoryKey(row, category));
  const cats = sortCategories([...groups.keys()], category, groups, values);
  out.categories = cats;
  const upper = cats.map((cat) =>
    aggregate(1, groups.get(cat) ?? [], vectors?.upper?.field ?? ''),
  );
  const lowerValues = cats.map((cat) =>
    aggregate(1, groups.get(cat) ?? [], vectors?.lower?.field ?? ''),
  );
  out.lowerValues = lowerValues;
  out.series = [
    {
      name: vectors?.upper?.displayName ?? vectors?.upper?.field ?? '',
      points: upper.map((value, i) => ({
        value,
        count: (groups.get(cats[i]) ?? []).length,
      })),
      seriesColorIndex: 0,
    },
  ];
  out.legend = [];
  return out;
}
