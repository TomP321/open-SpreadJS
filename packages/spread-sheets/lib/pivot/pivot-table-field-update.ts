import { PivotDataType, PivotTableFieldType } from './types.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotFieldUpdateMethods = {
  cacheType(sourceName: string): PivotDataType {
    const index = this.cache.fieldIndex.get(sourceName);
    return index === undefined
      ? PivotDataType.string
      : this.cache.fields[index]!.dataType;
  },
  /** Moves or removes (`updateField(name, -1)`) a field between areas. */
  updateField(name: string, area: PivotTableFieldType, index?: number): void {
    const model = this.models.find(
      (m) => m.sourceName === name || m.displayName === name,
    );
    if (!model) return;
    if (model.area !== -1 && model.area !== area) {
      const oldSiblings = this.areaFields(model.area).filter(
        (m) => m !== model,
      );
      oldSiblings.forEach((sibling, i) => {
        sibling.index = i;
      });
    }
    const targetArea: number = area;
    if (targetArea === -1) {
      model.area = -1;
      model.index = -1;
    } else
      this.add(
        model.sourceName,
        model.displayName,
        area,
        model.subtotal,
        index,
      );
    this._apply();
  },
  updateFieldName(oldName: string, newName: string): void {
    const model = this.models.find(
      (m) => m.sourceName === oldName || m.displayName === oldName,
    );
    if (!model) return;
    model.displayName = newName;
    for (const valueField of this.areaFields(PivotTableFieldType.valueField))
      if (valueField !== model && valueField.displayName === oldName)
        valueField.displayName = newName;
    this._apply();
  },
  remove(fieldName: string): void {
    const model = this.models.find(
      (m) =>
        (m.sourceName === fieldName || m.displayName === fieldName) &&
        m.area !== -1,
    );
    if (!model) return;
    // The find predicate excludes the unplaced -1 sentinel.
    const area = model.area as PivotTableFieldType;
    model.area = -1;
    model.index = -1;
    this.areaFields(area).forEach((sibling, i) => {
      sibling.index = i;
    });
    this._apply();
  },
} satisfies ThisType<PivotTableState>;
export interface PivotFieldUpdateApi {
  /** Moves or removes (`updateField(name, -1)`) a field between areas. */
  updateField(name: string, area: PivotTableFieldType, index?: number): void;
  updateFieldName(oldName: string, newName: string): void;
  /** Rimuove dalla sua area il primo campo corrispondente, mantenendo la sua voce nella cache sorgente. */
  remove(fieldName: string): void;
}
