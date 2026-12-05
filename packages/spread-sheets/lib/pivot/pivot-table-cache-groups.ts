import {
  buildDateGroups,
  buildNumberGroups,
  buildTextGroups,
} from './grouping.ts';
import { PivotDataType } from './types.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotCacheGroupsMethods = {
  /** Rebuilds the derived cache fields from the registered groups. */
  _applyGroupsToCache(): void {
    for (const group of this.groups) {
      const originIndex = this.cache.fieldIndex.get(group.origin);
      if (originIndex === undefined) continue;
      const origin = this.cache.fields[originIndex]!;
      const values = this.cache.rows.map((row) => row[originIndex]);
      if (group.kind === 'date') {
        // The group kind identifies the date spec stored in the open record.
        const spec = group.spec as {
          by: number;
          groupInterval?: number;
          start?: Date;
          end?: Date;
        };
        const derived = buildDateGroups(values, spec.by, spec);
        this.cache.addDerivedField(
          group.name,
          derived.column,
          PivotDataType.string,
          derived.items,
        );
        this.cache.fields[this.cache.fieldIndex.get(group.name)!]!.fieldGroup =
          derived.fieldGroup;
        // the origin field gains the trial's `fieldGroup: { par: 2 }` marker
        // Numeric derived groups always supply the array of group items.
        origin.fieldGroup = { par: 2 };
        origin.dataType = PivotDataType.date;
        this.derived.set(group.name, {
          ...derived,
          kind: 'date',
          origin: group.origin,
        });
      } else if (group.kind === 'number') {
        // Number groups store numeric bounds in their open spec.
        const spec = group.spec as { by: number; start?: number; end?: number };
        const derived = buildNumberGroups(values, spec);
        this.cache.regroupField(group.origin, derived.column, derived.items);
        // Numeric derived groups always supply the array of group items.
        origin.fieldGroup = {
          ...derived.fieldGroup,
          groupItems: derived.fieldGroup.groupItems as unknown[],
        };
        this.derived.set(group.origin, {
          ...derived,
          kind: 'number',
          origin: group.origin,
        });
      } else {
        // Text groups store the named item map in their open spec.
        const spec = group.spec as {
          fieldName: string;
          groupItems: Record<string, (string | number)[]>;
        };
        const derived = buildTextGroups(values, spec, origin.items);
        this.cache.addDerivedField(
          group.name,
          derived.column,
          PivotDataType.string,
        );
        this.cache.fields[this.cache.fieldIndex.get(group.name)!]!.fieldGroup =
          derived.fieldGroup;
        this.derived.set(group.name, {
          ...derived,
          kind: 'text',
          origin: group.origin,
        });
      }
    }
    // `base` is the origin field's cache index; the date origin gains a
    // `fieldGroup: { par }` marker counting its groups (trial JSON).
    for (const derived of this.derived.values()) {
      const originIndex = this.cache.fieldIndex.get(derived.origin);
      if (derived.fieldGroup && originIndex !== undefined)
        derived.fieldGroup.base = originIndex;
      if (derived.kind === 'number') {
        const origin = this.cache.fields[originIndex!]!;
        // Numeric derived groups always supply the array of group items.
        origin.fieldGroup = derived.fieldGroup;
      }
    }
    for (const origin of new Set(
      this.groups.filter((g) => g.kind === 'date').map((g) => g.origin),
    )) {
      const count = this.groups.filter(
        (g) => g.kind === 'date' && g.origin === origin,
      ).length;
      const field = this.cache.fields[this.cache.fieldIndex.get(origin)!];
      if (field) field.fieldGroup = { par: count + 2 };
    }
  },
} satisfies ThisType<PivotTableState>;
