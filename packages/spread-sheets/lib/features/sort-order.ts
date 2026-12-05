import type { Worksheet } from '../worksheet.ts';
import { Range } from '../primitives.ts';
import type { SortRangeOptions } from './sort-types.ts';
import { compareValues, isBlankSortValue } from './sort-values.ts';

export function sortOrder(
  sheet: Worksheet,
  range: Range,
  byRows: boolean,
  sortInfo: SortRangeOptions['sortInfo'],
  count: number,
): number[] {
  const order = Array.from({ length: count }, (_, index) => index);
  /**
   * The trial accepts both condition shapes: the flat `{ index, ascending }`
   * entry and the `{ sortBy: [{ index, ascending }], rowTop }` wrapper (the
   * Designer writes the second one). Only the sort keys are read; `rowTop` has
   * no effect on the trial either (verified by the probe).
   */
  const keysOf = (
    item: SortRangeOptions['sortInfo'][number],
  ): { index: number; ascending?: boolean }[] => {
    // Runtime accepts a wrapper with sortBy, not represented by the flat public type.
    const nested = (
      item as { sortBy?: { index: number; ascending?: boolean }[] }
    ).sortBy;
    return nested?.length
      ? nested
      : [{ index: item.index, ascending: item.ascending }];
  };
  // sortInfo.index is a SHEET column (byRows) or SHEET row (by columns), not an offset into
  // the range: the trial sorts sortRange(0, 10, n, 1, true, [{ index: 10 }]) by column K.
  const valueFor = (position: number, item: { index: number }): unknown =>
    byRows
      ? sheet.getValue(range.row + position, item.index)
      : sheet.getValue(item.index, range.col + position);
  const colorFor = (
    position: number,
    kind: 'backColor' | 'foreColor',
    item: { index: number },
  ): string | undefined => {
    // Rows carry their color in the sorted column, columns in the sorted row.
    const style = byRows
      ? sheet.getStyle(range.row + position, item.index)
      : sheet.getStyle(item.index, range.col + position);
    const value = style ? style[kind] : undefined;
    return typeof value === 'string' ? value : undefined;
  };
  // Materialise every sort key once per position: the comparator then reads a
  // cache instead of calling getValue/getStyle twice per comparison.
  interface KeySpec {
    item: SortRangeOptions['sortInfo'][number];
    key: { index: number; ascending?: boolean };
    kind: 'value' | 'backColor' | 'foreColor';
  }
  const keySpecs: KeySpec[] = [];
  for (const item of sortInfo)
    for (const key of keysOf(item)) {
      let kind: KeySpec['kind'] = 'value';
      if (item.backColor !== undefined) kind = 'backColor';
      else if (item.fontColor !== undefined) kind = 'foreColor';
      keySpecs.push({ item, key, kind });
    }
  const keyCache = keySpecs.map(() => new Array<unknown>(count));
  for (let position = 0; position < count; position++)
    for (let keyIndex = 0; keyIndex < keySpecs.length; keyIndex++) {
      const spec = keySpecs[keyIndex]!;
      keyCache[keyIndex]![position] =
        spec.kind === 'value'
          ? valueFor(position, spec.key)
          : colorFor(position, spec.kind, spec.key);
    }
  const compare = (a: number, b: number): number => {
    for (let keyIndex = 0; keyIndex < keySpecs.length; keyIndex++) {
      const spec = keySpecs[keyIndex]!;
      const item = spec.item;
      let result: number;
      const fn = item.compare ?? item.compareFunction;
      if (fn) result = fn(keyCache[keyIndex]![a], keyCache[keyIndex]![b]);
      else if (spec.kind !== 'value') {
        const wanted = item.backColor ?? item.fontColor;
        const colorA = keyCache[keyIndex]![a];
        const colorB = keyCache[keyIndex]![b];
        // An empty wanted color selects cells with no explicit fill/font color.
        const matches = (color: unknown): boolean =>
          color === wanted ||
          (color === undefined && (wanted === '' || wanted === undefined));
        if (matches(colorA)) result = matches(colorB) ? 0 : -1;
        else result = matches(colorB) ? 1 : 0;
        if (item.order === 'bottom') result = -result;
      } else {
        // Blank cells stay at the bottom whatever the direction (trial probe).
        const blankA = isBlankSortValue(keyCache[keyIndex]![a]);
        const blankB = isBlankSortValue(keyCache[keyIndex]![b]);
        if (blankA || blankB) {
          if (blankA !== blankB) return blankA ? 1 : -1;
          continue;
        }
        result = compareValues(keyCache[keyIndex]![a], keyCache[keyIndex]![b]);
      }
      if (result)
        return (spec.key.ascending ?? item.ascending) === false
          ? -result
          : result;
    }
    return 0;
  };
  order.sort(compare);
  return order;
}
