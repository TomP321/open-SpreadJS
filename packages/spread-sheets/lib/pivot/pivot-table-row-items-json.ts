import {
  GrandTotalPosition,
  PivotTableFieldType,
  PivotTableLayoutType,
} from './types.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotRowItemsJsonMethods = {
  rowItemsJson(): unknown[] {
    const fields = this.areaFields(PivotTableFieldType.rowField);
    if (!fields.length) return [{ pivotItemIndexes: [] }];
    const showDrill = this.options.showDrill !== false;
    const tabular = this.layout === PivotTableLayoutType.tabular;
    const out: Record<string, unknown>[] = [];
    const prev: (number | null)[] = [];
    /**
     * One entry per visible row item/subtotal (trial encoding): when the
     * parent path changed, all new levels go into a single `pivotItemIndexes`
     * array (tabular layout and first occurrences); a deeper new level alone
     * is written as `[index]` with `repeatCount` = level. In compact/outline
     * layouts every level of a fresh path gets its own entry (the trial has
     * one grid row per group there).
     */
    const emit = (path: string[], level: number, type?: 'default'): void => {
      const indexes = path.map((item, l) =>
        this.axisItemIndex(fields[l]!, item),
      );
      let k = 0;
      while (k < level && indexes[k] === prev[k]) k++;
      if (tabular || k === level) {
        const entry: Record<string, unknown> =
          k === level && level > 0 && k > 0
            ? { pivotItemIndexes: [indexes[level]!], repeatCount: level }
            : { pivotItemIndexes: indexes.slice(k, level + 1) };
        if (type) entry.type = type;
        out.push(entry);
      } else {
        for (let l = k; l <= level; l++) {
          const entry: Record<string, unknown> = {
            pivotItemIndexes: [indexes[l]!],
          };
          if (l > 0) entry.repeatCount = l;
          if (l === level && type) entry.type = type;
          out.push(entry);
        }
      }
      prev.length = 0;
      indexes.slice(0, level + 1).forEach((idx, l) => {
        prev[l] = idx;
      });
    };
    const walk = (level: number, path: string[]): void => {
      const model = fields[level]!;
      const under = path.map(
        (item, i) => [fields[i]!.sourceName, item] as const,
      ); // Fixed readonly field/item tuple required by the path type.
      const isLeaf = level === fields.length - 1;
      for (const item of this.visibleItems(model, under)) {
        const itemPath = [...path, item];
        const collapsed =
          !isLeaf && showDrill && this.isCollapsedItem(model.sourceName, item);
        const showSub = !isLeaf && this.subtotalShown(model);
        const onTop = showSub && model.isShowSubtotalTop === true;
        if (onTop) emit(itemPath, level, 'default');
        if (isLeaf || collapsed) emit(itemPath, level);
        else walk(level + 1, itemPath);
        if (showSub && !onTop && !collapsed) emit(itemPath, level, 'default');
      }
    };
    walk(0, []);
    const grandRow =
      ((this.options.grandTotalPosition ?? GrandTotalPosition.both) &
        GrandTotalPosition.row) !==
      0;
    if (grandRow) out.push({ pivotItemIndexes: [null], type: 'grand' });
    return out;
  },
} satisfies ThisType<PivotTableState>;
