import { GrandTotalPosition, PivotTableFieldType } from './types.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotColumnItemsJsonMethods = {
  columnItemsJson(): unknown[] {
    if (!this.resolved) return [];
    const colFields = this.areaFields(PivotTableFieldType.columnField);
    if (!colFields.length) {
      // Without column fields the data fields take the place of the axis.
      const valueFields = this.areaFields(PivotTableFieldType.valueField);
      return valueFields.length > 1
        ? valueFields.map((_, index) => ({ pivotItemIndexes: [index] }))
        : [{ pivotItemIndexes: [] }];
    }
    const valueFields = this.areaFields(PivotTableFieldType.valueField);
    const valuesOuter = valueFields.length > 1;
    const showDrill = this.options.showDrill !== false;
    const out: Record<string, unknown>[] = [];
    const groups = valuesOuter ? valueFields : [valueFields[0]!];
    groups.forEach((_value, valueIndex) => {
      const prev: (number | null)[] = [];
      /** Column entries always merge all new levels into one path array. */
      const emit = (
        indexes: (number | null)[],
        level: number,
        type?: 'default',
      ): void => {
        let k = 0;
        while (k < level && indexes[k] === prev[k]) k++;
        const entry: Record<string, unknown> =
          k === level && level > 0 && k > 0
            ? { pivotItemIndexes: [indexes[level]!], repeatCount: level }
            : { pivotItemIndexes: indexes.slice(k, level + 1) };
        if (type) entry.type = type;
        if (valuesOuter && valueIndex > 0) entry.dataFieldIndex = valueIndex;
        out.push(entry);
        prev.length = 0;
        indexes.slice(0, level + 1).forEach((idx, l) => {
          prev[l] = idx;
        });
      };
      const pathIndexes = (path: string[]): (number | null)[] => {
        const indexes: (number | null)[] = [];
        if (valuesOuter) indexes.push(valueIndex === 0 ? null : valueIndex);
        path.forEach((item, l) =>
          indexes.push(this.axisItemIndex(colFields[l]!, item)),
        );
        return indexes;
      };
      const walkCol = (level: number, path: string[]): void => {
        const model = colFields[level]!;
        const under = path.map(
          (item, i) => [colFields[i]!.sourceName, item] as const,
        ); // Fixed readonly field/item tuple required by the path type.
        for (const item of this.visibleItems(model, under)) {
          const child = [...path, item];
          if (showDrill && this.isCollapsedItem(model.sourceName, item)) {
            emit(pathIndexes(child), child.length + (valuesOuter ? 1 : 0) - 1);
            continue;
          }
          const before = out.length;
          if (level === colFields.length - 1)
            emit(pathIndexes(child), child.length + (valuesOuter ? 1 : 0) - 1);
          else walkCol(level + 1, child);
          if (out.length === before) continue;
          if (level < colFields.length - 1 && this.subtotalShown(model))
            emit(
              pathIndexes(child),
              child.length + (valuesOuter ? 1 : 0) - 1,
              'default',
            );
        }
      };
      walkCol(0, []);
    });
    const grandColumn =
      ((this.options.grandTotalPosition ?? GrandTotalPosition.both) &
        GrandTotalPosition.col) !==
      0;
    if (grandColumn)
      groups.forEach((_value, valueIndex) => {
        const entry: Record<string, unknown> = {
          pivotItemIndexes: [
            valuesOuter && valueIndex !== 0 ? valueIndex : null,
          ],
          type: 'grand',
        };
        if (valuesOuter && valueIndex > 0) entry.dataFieldIndex = valueIndex;
        out.push(entry);
      });
    return out;
  },
} satisfies ThisType<PivotTableState>;
