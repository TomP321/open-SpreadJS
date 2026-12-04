import type { IFieldInfo } from './types.ts';
import type { PivotFieldModel } from './engine.ts';
import { PivotDataType, PivotTableFieldType } from './types.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotFieldInfoMethods = {
  getField(fieldName: string): IFieldInfo | undefined {
    const model = this.fieldFor(fieldName);
    return model ? this.fieldInfo(model) : undefined;
  },
  fieldInfo(model: PivotFieldModel): IFieldInfo {
    const info: IFieldInfo = {
      fieldName: model.displayName,
      sourceName: model.sourceName,
      dataType: model.dataType,
      pivotArea: model.area as PivotTableFieldType,
      pivotIndex: model.index,
    };
    const cacheField = this.cache.fields[this.cache.fieldIndex.get(model.sourceName)!];
    const derived = this.derived.get(model.sourceName);
    if (derived?.kind === 'number') {
      info.start = derived.fieldGroup.startNum as number;
      info.end = derived.fieldGroup.endNum as number;
    } else if (derived?.kind === 'date' && derived.start) {
      info.start = derived.start;
      info.end = derived.end as Date;
    } else if (model.area === PivotTableFieldType.valueField && cacheField?.min !== undefined) {
      // Trial: a data field with missing cells reports an empty `start`.
      info.start = (cacheField.blanks ? '' : cacheField.min) as number;
      info.end = cacheField.max;
    } else if (cacheField && (model.area === PivotTableFieldType.rowField || model.area === PivotTableFieldType.columnField || model.area === PivotTableFieldType.filterField)) {
      // TASK 93: the documented IFieldInfo range for row/col/filter fields (the trial's
      // Grouping dialog pre-fills Starting at / Ending at from these).
      if (cacheField.dataType === PivotDataType.number && cacheField.min !== undefined) { info.start = cacheField.min; info.end = cacheField.max; }
      else if (cacheField.dataType === PivotDataType.date && cacheField.items.length) {
        let lo = Infinity, hi = -Infinity;
        for (const key of cacheField.items) { const t = Number(key); if (Number.isFinite(t)) { if (t < lo) lo = t; if (t > hi) hi = t; } }
        if (lo <= hi) { info.start = new Date(lo); info.end = new Date(hi); }
      }
    }
    return info;
  },
  getFieldsByArea(area?: PivotTableFieldType): IFieldInfo[] {
    const rank: Record<number, number> = { [PivotTableFieldType.rowField]: 0, [PivotTableFieldType.filterField]: 1, [PivotTableFieldType.columnField]: 2, [PivotTableFieldType.valueField]: 3 };
    const models = area === undefined
      ? this.models.filter(model => model.area !== -1).sort((a, b) => rank[a.area as number] - rank[b.area as number] || a.index - b.index)
      : this.areaFields(area);
    return models.map(model => this.fieldInfo(model));
  },
} satisfies ThisType<PivotTableState>;
export interface PivotFieldInfoApi {
  getField(fieldName: string): IFieldInfo | undefined;
  getFieldsByArea(area?: PivotTableFieldType): IFieldInfo[];
}
