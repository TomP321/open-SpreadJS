import type { PivotTableState } from './pivot-table-state.ts';
export const pivotSlicerRowFilterMethods = {
  /** Rows surviving every item-slicer selection and timeline range (undefined = all). */
  _slicerRowFilter(exceptField?: string): Set<number> | undefined {
    let out: Set<number> | undefined;
    const keep = (rows: readonly number[]): void => {
      const set = new Set(rows);
      out =
        out === undefined ? set : new Set([...out].filter((r) => set.has(r)));
    };
    for (const model of this.models) {
      if (model.sourceName === exceptField) continue;
      const index = this.cache.fieldIndex.get(model.sourceName);
      if (model.slicerItems?.size) {
        if (index === undefined) {
          keep([]);
          continue;
        }
        const field = this.cache.fields[index]!;
        const rows: number[] = [];
        for (const key of model.slicerItems) {
          const item = field.itemIndex.get(key);
          if (item !== undefined) rows.push(...field.buckets[item]!);
        }
        keep(rows);
      }
      if (model.timelineRange) {
        if (index === undefined) {
          keep([]);
          continue;
        }
        const from = Number(model.timelineRange.from);
        const to = Number(model.timelineRange.to);
        const rows: number[] = [];
        for (let row = 0; row < this.cache.rows.length; row++) {
          const value = this.cache.displayValue(row, index);
          let time: number;
          if (value instanceof Date) time = value.getTime();
          else time = typeof value === 'number' ? value : Number(value);
          if (Number.isFinite(time) && time >= from && time <= to)
            rows.push(row);
        }
        keep(rows);
      }
    }
    return out;
  },
} satisfies ThisType<PivotTableState>;
