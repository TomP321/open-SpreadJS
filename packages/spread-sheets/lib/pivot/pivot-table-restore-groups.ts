import type { IDateGroupsInfo, INumberGroupInfo, ITextGroupInfo } from './types.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotRestoreGroupsMethods = {
  /** Rebuilds groups, calc fields and calc items from the cache JSON. */
  restoreGroupingAndCalc(cache: Record<string, unknown> | undefined): void {
    const cacheFields = Array.isArray(cache?.fields) ? cache.fields as Record<string, unknown>[] : [];
    if (!cacheFields.length) return;
    const parOrigin = cacheFields
      .find(field => (field.fieldGroup as Record<string, unknown> | undefined)?.par !== undefined)
      ?.name;
    for (const field of cacheFields) {
      const name = String(field.name ?? '');
      if (typeof field.formula === 'string' && !this.calcFields.has(name)) {
        this.calcFields.set(name, field.formula);
        continue;
      }
      const group = field.fieldGroup as Record<string, unknown> | undefined;
      if (!group) continue;
      if (typeof group.groupBy === 'string' && parOrigin) {
        const unit = group.groupBy === 'years' ? 6 : group.groupBy === 'quarters' ? 5 : group.groupBy === 'months' ? 4 : 3;
        this.group({ originFieldName: String(parOrigin), dateGroups: [{ by: unit }] } as IDateGroupsInfo);
      } else if (typeof group.groupInterval === 'number') {
        this.group({
          originFieldName: name,
          numberGroup: { by: group.groupInterval, start: group.startNum as number, end: group.endNum as number },
        } as INumberGroupInfo);
      } else if (Array.isArray(group.discreteGroup)) {
        const unescape = (value: unknown): string => String(value)
          .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
        const groupNames = (group.groupItems as { value?: unknown }[]).map(item => unescape(item.value));
        const discrete = group.discreteGroup as number[];
        const base = cacheFields.find(other => other.name !== name
          && Array.isArray(other.entities)
          && (other.entities as unknown[]).length === discrete.length
          && other.fieldGroup === undefined && typeof other.formula !== 'string');
        if (base) {
          const entities = base.entities as { value?: unknown }[];
          const map: Record<string, (string | number)[]> = {};
          discrete.forEach((groupIndex, entityIndex) => {
            const groupName = groupNames[groupIndex];
            if (groupName === undefined) return;
            (map[groupName] ??= []).push(String(entities[entityIndex]?.value ?? ''));
          });
          this.group({ originFieldName: String(base.name), textGroup: { fieldName: name, groupItems: map } } as ITextGroupInfo);
        }
      }
    }
    const calculatedItems = Array.isArray(cache?.calculatedItems) ? cache?.calculatedItems as Record<string, unknown>[] : [];
    for (const item of calculatedItems) {
      const formula = String(item.formula ?? '');
      const reference = (item.pivotArea as Record<string, unknown> | undefined)?.references as { field?: number; indexes?: number[] }[] | undefined;
      const fieldIndex = Number(reference?.[0]?.field);
      const entityIndex = Number(reference?.[0]?.indexes?.[0]);
      const field = cacheFields[fieldIndex];
      const entities = Array.isArray(field?.entities) ? field?.entities as { value?: unknown }[] : [];
      const itemName = entities[entityIndex]?.value;
      if (field?.name !== undefined && itemName !== undefined)
        this.addCalcItem(String(field.name), String(itemName), formula);
    }
  },
} satisfies ThisType<PivotTableState>;
