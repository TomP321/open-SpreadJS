import type { BoundPlot, RowList } from './bound-types.ts';
import type { IPlotOption, IValueEncodingOption } from './types.ts';
import { formatCell } from './binding-format.ts';
import { aggregatePoint } from './binding-aggregate.ts';

export function bindDetails(
  out: BoundPlot,
  encodings: NonNullable<IPlotOption['encodings']>,
  cats: string[],
  groups: Map<string, RowList>,
  workValues: IValueEncodingOption[],
  scatterLike: boolean,
  values: IValueEncodingOption[],
): void {
  // `details` subdivides every category band (trial tooltip-details crop):
  // one sub-bar per unique detail value, in row order, same series colour,
  // no extra legend entries.
  const detailField = (encodings.details ?? [])[0]?.field;
  if (detailField && cats.length && !(scatterLike && values.length >= 2)) {
    out.detailKeys = cats.map((cat) => {
      const keys: string[] = [];
      for (const row of groups.get(cat) ?? []) {
        const key = formatCell(row[detailField]);
        if (!keys.includes(key)) keys.push(key);
      }
      return keys;
    });
    out.series.forEach((s, si) => {
      const spec = workValues[si];
      s.subs = cats.map((cat, ci) =>
        (out.detailKeys![ci] ?? []).map(
          (key) =>
            aggregatePoint(
              spec,
              (groups.get(cat) ?? []).filter(
                (row) => formatCell(row[detailField]) === key,
              ),
            ).value,
        ),
      );
    });
  }
}
