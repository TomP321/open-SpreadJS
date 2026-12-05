import type { PivotTableState } from './pivot-table-state.ts';
export const pivotRestoreGroupsMethods = {
  /** Rebuilds groups, calc fields and calc items from the cache JSON. */
  restoreGroupingAndCalc(cache: Record<string, unknown> | undefined): void {
    const cacheFields: Record<string, unknown>[] = Array.isArray(cache?.fields)
      ? cache.fields
      : [];
    if (!cacheFields.length) return;
    // The cache JSON carries grouping descriptors in open records.
    const parOrigin = cacheFields.find(
      (field) =>
        (field.fieldGroup as Record<string, unknown> | undefined)?.par !==
        undefined,
    )?.name;
    for (const field of cacheFields) {
      const name = String(field.name ?? '');
      if (typeof field.formula === 'string' && !this.calcFields.has(name)) {
        this.calcFields.set(name, field.formula);
        continue;
      }
      // Read the optional grouping payload unchanged, without validating legacy JSON.
      const group = field.fieldGroup as Record<string, unknown> | undefined;
      if (!group) continue;
      if (typeof group.groupBy === 'string' && parOrigin) {
        let unit: number;
        switch (group.groupBy) {
          case 'years':
            unit = 6;
            break;
          case 'quarters':
            unit = 5;
            break;
          case 'months':
            unit = 4;
            break;
          default:
            unit = 3;
        }
        this.group({
          originFieldName: String(parOrigin),
          dateGroups: [{ by: unit }],
        });
      } else if (typeof group.groupInterval === 'number') {
        // A numeric group descriptor carries numeric bounds in its open JSON slots.
        this.group({
          originFieldName: name,
          numberGroup: {
            by: group.groupInterval,
            start: group.startNum as number,
            end: group.endNum as number,
          },
        });
      } else if (Array.isArray(group.discreteGroup)) {
        const unescape = (value: unknown): string =>
          String(value)
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&amp;/g, '&');
        // Discrete groups store the group-item entity array alongside their indices.
        const groupNames = (group.groupItems as { value?: unknown }[]).map(
          (item) => unescape(item.value),
        );
        const discrete: number[] = group.discreteGroup;
        const base = cacheFields.find(
          (other) =>
            other.name !== name &&
            Array.isArray(other.entities) &&
            other.entities.length === discrete.length &&
            other.fieldGroup === undefined &&
            typeof other.formula !== 'string',
        );
        if (base) {
          // The find predicate ensures that this source field has an entity array.
          const entities = base.entities as { value?: unknown }[];
          const map: Record<string, (string | number)[]> = {};
          discrete.forEach((groupIndex, entityIndex) => {
            const groupName = groupNames[groupIndex];
            if (groupName === undefined) return;
            (map[groupName] ??= []).push(
              String(entities[entityIndex]?.value ?? ''),
            );
          });
          this.group({
            originFieldName: String(base.name),
            textGroup: { fieldName: name, groupItems: map },
          });
        }
      }
    }
    const calculatedItems: Record<string, unknown>[] = Array.isArray(
      cache?.calculatedItems,
    )
      ? cache.calculatedItems
      : [];
    for (const item of calculatedItems) {
      const formula = String(item.formula ?? '');
      // Calculated-item references are nested in the open cache JSON area payload.
      const reference = (item.pivotArea as Record<string, unknown> | undefined)
        ?.references as { field?: number; indexes?: number[] }[] | undefined;
      const fieldIndex = Number(reference?.[0]?.field);
      const entityIndex = Number(reference?.[0]?.indexes?.[0]);
      const field = cacheFields[fieldIndex];
      const entities: { value?: unknown }[] = Array.isArray(field?.entities)
        ? field.entities
        : [];
      const itemName = entities[entityIndex]?.value;
      if (field?.name !== undefined && itemName !== undefined)
        this.addCalcItem(String(field.name), String(itemName), formula);
    }
  },
} satisfies ThisType<PivotTableState>;
