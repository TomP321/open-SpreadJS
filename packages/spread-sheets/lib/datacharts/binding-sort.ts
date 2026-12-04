import type { ICategoryEncodingOption, IValueEncodingOption } from './types.ts';
import type { RowList } from './bound-types.ts';
import { aggregate } from './binding-aggregate.ts';

export const VALUE_NAMES = 'VALUE_NAMES';

export function sortCategories(
    cats: string[],
    category: ICategoryEncodingOption | undefined,
    groups: Map<string, RowList>,
    values: IValueEncodingOption[],
): string[] {
    const sort = category?.sort;
    if (!sort || String(sort.order ?? 'None') === 'None') return cats;
    const agg = sort.aggregate ?? 1;
    const score = (cat: string): number => {
        const rows = groups.get(cat) ?? [];
        if (sort.field === VALUE_NAMES && values.length) return aggregate(agg, rows, values[0].field);
        return aggregate(agg, rows, sort.field);
    };
    const scores = new Map(cats.map(cat => [cat, score(cat)]));
    const desc = String(sort.order) === 'Descending';
    return [...cats].sort((a, b) => {
        const left = scores.get(a) ?? 0;
        const right = scores.get(b) ?? 0;
        return desc ? right - left : left - right;
    });
}
