import type { IPlotOption, IValueEncodingOption } from './types.ts';
import type { RowList, BoundPlot } from './bound-types.ts';
import { applyFilter } from './binding-filter.ts';
import { isStockEncoding, bindStock, isRangeEncoding, bindRange } from './binding-vectors.ts';
import { toNumber } from './binding-format.ts';
import { groupBy, categoryKey } from './binding-category.ts';
import { sortCategories, VALUE_NAMES } from './binding-sort.ts';
import { aggregatePoint, firstValueOf } from './binding-aggregate.ts';
import { bindDetails } from './binding-details.ts';

/** Build the bound model for one plot against the given rows. */
export function bindPlot(plot: IPlotOption, allRows: RowList): BoundPlot {
    const out: BoundPlot = {
        plot,
        categories: [],
        series: [],
        legend: [],
        splitByValues: true,
    };
    const encodings = plot.encodings ?? {};
    const rows = applyFilter(allRows, encodings.filter);
    const category = encodings.category;
    const color = encodings.color;
    // The scalar field view is also passed to category sorting for vector plots; keep the original permissive input.
    const values = (encodings.values ?? []) as IValueEncodingOption[];

    if (isStockEncoding(encodings.values)) return bindStock(out, encodings, rows, category, values);
    let workValues = values;
    if (isRangeEncoding(encodings.values)) return bindRange(out, encodings, rows, category, values);

    if (!values.length) return out;
    const scatterLike = /^(scatter|bubble)$/i.test(String(plot.type));
    if (scatterLike && values.length >= 2) {
        // Trial (measured on the scatter crop, every point checked): values[0]
        // is the HORIZONTAL channel and values[1] the vertical one.
        workValues = [values[1]];
        out.xs = rows.map(row => toNumber(row[values[0].field]));
    }
    else out.xs = undefined;

    const groups = groupBy(rows, row => categoryKey(row, category));
    let cats = sortCategories([...groups.keys()], category, groups, workValues);
    if (scatterLike && values.length >= 2) cats = []; // scatter ignores the category axis
    out.categories = cats;

    const colorField = color && color.field !== VALUE_NAMES ? color.field : undefined;
    const uniqueColorKeys: string[] = [];
    const colorIndexOf = (key: string): number => {
        let index = uniqueColorKeys.indexOf(key);
        if (index < 0) {
            uniqueColorKeys.push(key);
            index = uniqueColorKeys.length - 1;
        }
        return index;
    };

    // All plot families (stacked included) keep one series per values[] entry.
    // A colour encoding only picks one palette colour per category group (first
    // matching colour value) and lists the colour values in the legend; only
    // VALUE_NAMES splits the values into series (trial behaviour).
    out.splitByValues = true;
    out.series = workValues.map((valueSpec, seriesIndex) => {
        const points = cats.map(cat => aggregatePoint(valueSpec, groups.get(cat) ?? []));
        const pointColorIndices = colorField
            ? cats.map(cat => colorIndexOf(firstValueOf(groups.get(cat) ?? [], colorField)))
            : undefined;
        return {
            name: valueSpec.displayName ?? valueSpec.field,
            points,
            seriesColorIndex: seriesIndex,
            pointColorIndices,
        };
    });
    if (scatterLike && values.length >= 2 && out.series.length) {
        // Scatter: each row is one point; x comes from values[0], y from values[1].
        const spec = values[1];
        out.xs = rows.map(row => toNumber(row[values[0].field]));
        out.series = [{
            name: spec.displayName ?? spec.field,
            points: rows.map(row => aggregatePoint(spec, [row])),
            seriesColorIndex: 0,
        }];
        const sizeField = encodings.size?.field;
        if (sizeField) out.sizeValues = rows.map(row => toNumber(row[sizeField]));
        if (colorField) {
            out.series[0].pointColorIndices = rows.map(row => colorIndexOf(firstValueOf([row], colorField)));
            out.legend = [...uniqueColorKeys];
        }
    }

    bindDetails(out, encodings, cats, groups, workValues, scatterLike, values);

    if (colorField) out.legend = [...uniqueColorKeys];
    else if (color && color.field === VALUE_NAMES) out.legend = out.series.map(s => s.name);
    else if (out.series.length > 1) out.legend = out.series.map(s => s.name);
    return out;
}
