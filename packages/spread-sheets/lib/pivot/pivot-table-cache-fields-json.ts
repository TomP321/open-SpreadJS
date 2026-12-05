import type { PivotTableState } from './pivot-table-state.ts';
import type { RawCacheItems } from './pivot-table-cache-raw-items.ts';
import { PivotDataType } from './types.ts';
import {
  entityKind,
  entityValue,
  usDateFromKey,
} from './pivot-table-json-utils.ts';
export function cacheFieldsJson(
  this: PivotTableState,
  rawItems: Map<string, RawCacheItems>,
  numberGrouped: Set<string>,
): {
  fields: Record<string, unknown>[];
  calculatedItems: Record<string, unknown>[];
  calcItemCount: number;
} {
  const calculatedItems: Record<string, unknown>[] = [];
  let calcItemCount = 0;
  const fields = this.cache.fields.map((field) => {
    const name = field.name;
    const derived = this.derived.get(name);
    if (this.calcFields.has(name))
      return {
        name,
        formula: this.calcFields.get(name),
        databaseField: false,
        entities: [{ type: 'm' }],
      };
    if (derived && derived.kind !== 'number')
      return {
        name,
        databaseField: false,
        entities: [],
        fieldGroup: derived.fieldGroup,
      };
    if (numberGrouped.has(name) && derived!.fieldGroup.autoStart !== true)
      return {
        name,
        containsSemiMixedTypes: false,
        entities: [],
        fieldGroup: derived!.fieldGroup,
      };
    const raw = rawItems.get(name);
    const entityItems = raw ? raw.items : field.items;
    // Trial semantics: every blank cell becomes a trailing `{type:'m'}` entity
    // referenced from the records; mixed fields type each entity individually.
    const blanks =
      this.calcFields.has(name) || derived ? 0 : (field.blanks ?? 0);
    const entityCount = entityItems.length + blanks;
    const numberEntities =
      field.dataType === PivotDataType.number
        ? entityItems.map((item) => Number(item))
        : [...(field.numericKeys ?? [])].map(Number);
    const numberSet =
      field.dataType === PivotDataType.number
        ? new Set(entityItems)
        : (field.numericKeys ?? new Set<string>());
    let numberInfo: Record<string, unknown>;
    if (field.dataType === PivotDataType.number) {
      numberInfo = {
        containsNumber: true,
        minValue: field.min,
        maxValue: field.max,
        containsInteger: entityItems.every((item) =>
          Number.isInteger(Number(item)),
        ),
        containsString: false,
        // Trial: a numeric field with missing cells drops the
        // containsSemiMixedTypes key instead of setting it.
        ...(blanks > 0 ? {} : { containsSemiMixedTypes: false }),
      };
    } else numberInfo = {};
    let dateInfo: Record<string, unknown>;
    if (field.dataType === PivotDataType.date) {
      dateInfo = {
        containsDate: true,
        minDate: usDateFromKey(entityItems[0]),
        maxDate: usDateFromKey(entityItems[entityItems.length - 1]),
        containsString: false,
        containsNonDate: false,
        containsSemiMixedTypes: false,
        ...(blanks > 0 ? { containsBlank: true } : {}),
      };
    } else dateInfo = {};
    const entry: Record<string, unknown> = {
      name,
      ...numberInfo,
      ...dateInfo,
      ...(field.fieldGroup ? { fieldGroup: field.fieldGroup } : {}),
      containsString: field.dataType === PivotDataType.string,
      ...(blanks > 0 ? { containsBlank: true } : {}),
      ...(field.numericKeys?.size && field.dataType === PivotDataType.string
        ? {
            containsNumber: true,
            minValue: Math.min(...numberEntities),
            maxValue: Math.max(...numberEntities),
            containsInteger: numberEntities.every((value) =>
              Number.isInteger(value),
            ),
            containsMixedTypes: true,
            containsSemiMixedTypes: true,
          }
        : {}),
      entities: [
        ...entityItems.map((item) => ({
          type: numberSet.has(item) ? 'n' : entityKind(field.dataType),
          value: numberSet.has(item)
            ? Number(item)
            : entityValue(field.dataType, item),
          isCalculatedItem: field.calcItems?.has(item) === true,
        })),
        ...(blanks > 0
          ? Array.from({ length: entityCount - entityItems.length }, () => ({
              type: 'm',
            }))
          : []),
      ],
    };
    for (const item of field.items)
      if (field.calcItems?.has(item)) {
        const model = this.models.find((m) => m.sourceName === name);
        const info = model?.calcItems?.get(item);
        if (!info) continue;
        calcItemCount++;
        calculatedItems.push({
          formula: info.formula,
          pivotArea: {
            references: [
              {
                field: this.cache.fields.indexOf(field),
                indexes: [field.itemIndex.get(item) ?? -1],
              },
            ],
            outline: true,
          },
        });
      }
    return entry;
  });
  return { fields, calculatedItems, calcItemCount };
}
