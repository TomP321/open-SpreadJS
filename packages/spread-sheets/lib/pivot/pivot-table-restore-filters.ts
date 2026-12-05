import { PivotTableFieldType } from './types.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotRestoreFiltersMethods = {
  /** Rebuilds `valueFilter` from the trial `pivotFilters[]` entries. */
  restorePivotFilters(
    entry: Record<string, unknown>,
    cache: Record<string, unknown> | undefined,
  ): void {
    const list: Record<string, unknown>[] = Array.isArray(entry.pivotFilters)
      ? entry.pivotFilters
      : [];
    if (!list.length) return;
    // The optional cache JSON stores an array of field descriptors in an open slot.
    const names = (
      (cache?.fields as Record<string, unknown>[] | undefined) ?? []
    ).map((field) => String(field.name));
    const dataFields = this.areaFields(PivotTableFieldType.valueField);
    for (const filter of list) {
      const sourceName =
        names[Number(filter.fld)] ?? this.resolved?.fields[Number(filter.fld)];
      const model = sourceName
        ? this.models.find((m) => m.sourceName === sourceName && m.area !== -1)
        : undefined;
      if (!model) continue;
      // Legacy filter JSON nests the condition list inside an open autoFilter object.
      const conditions = (
        filter.autoFilter as Record<string, unknown> | undefined
      )?.filterItemMap as Record<string, unknown>[] | undefined;
      // Each filter item carries an open condition array.
      const info = (
        conditions?.[0]?.conditions as Record<string, unknown>[] | undefined
      )?.[0];
      if (!info) continue;
      const measure = dataFields[Number(filter.iMeasureFld)] ?? dataFields[0];
      const conType = Number(filter.conType);
      if (conType === 3) {
        // The restored measure may be absent; retain undefined despite the public required name.
        model.valueFilter = {
          conditionByName: measure?.displayName,
          condition: {
            conType: 3,
            val: Number(info.expected),
            type: Number(info.compareType ?? 0),
            operator: Number(info.type) === 1 ? 1 : -1,
          },
          kind: 'condition',
        } as NonNullable<typeof model.valueFilter>;
      } else {
        // Both operands are optional open JSON records, preserved without normalization.
        const item1 = info.item1 as Record<string, unknown> | undefined;
        const item2 = info.item2 as Record<string, unknown> | undefined;
        const val =
          item2 && item2.expected !== undefined
            ? [item1?.expected, item2.expected]
            : [item1?.expected];
        // The restored measure may be absent; retain undefined despite the public required name.
        model.valueFilter = {
          conditionByName: measure?.displayName,
          condition: {
            conType,
            val: val.map(Number),
            operator: Number(info.compareType ?? filter.operator),
          },
          kind: 'condition',
        } as NonNullable<typeof model.valueFilter>;
      }
    }
  },
} satisfies ThisType<PivotTableState>;
