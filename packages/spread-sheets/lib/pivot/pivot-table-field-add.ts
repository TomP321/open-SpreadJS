import { PivotTableFieldType, SubtotalType } from './types.ts';
import type { PivotFieldModel } from './engine.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotFieldAddMethods = {
  add(
    sourceName: string,
    displayName: string,
    area: number,
    subtotal?: SubtotalType,
    index?: number,
  ): void {
    const areaValue: PivotTableFieldType = area;
    let model: PivotFieldModel | undefined;
    if (areaValue === PivotTableFieldType.valueField) {
      // The same source field can sit in the data area several times.
      model = this.models.find(
        (m) =>
          m.sourceName === sourceName &&
          m.area === areaValue &&
          (displayName === undefined || displayName === null
            ? m.subtotal === (subtotal ?? SubtotalType.sum)
            : m.displayName === displayName),
      );
      if (!model)
        model = this.models.find(
          (m) => m.sourceName === sourceName && m.area === -1,
        );
      if (!model) {
        model = {
          sourceName,
          displayName: displayName ?? sourceName,
          area: -1,
          index: -1,
          dataType: this.cacheType(sourceName),
          isShowSubtotalTop: false,
        };
        this.models.push(model);
      }
    } else {
      model = this.models.find((m) => m.sourceName === sourceName);
      if (!model) {
        model = {
          sourceName,
          displayName: displayName ?? sourceName,
          area: -1,
          index: -1,
          dataType: this.cacheType(sourceName),
          isShowSubtotalTop: false,
        };
        this.models.push(model);
      }
    }
    model.displayName = displayName ?? sourceName;
    if (
      areaValue === PivotTableFieldType.valueField &&
      subtotal === undefined &&
      model.subtotal === undefined
    )
      model.subtotal = SubtotalType.sum;
    else if (subtotal !== undefined) model.subtotal = subtotal;
    const siblings = this.areaFields(areaValue).filter((m) => m !== model);
    const at =
      index === undefined || index < 0
        ? siblings.length
        : Math.min(index, siblings.length);
    for (const sibling of siblings) if (sibling.index >= at) sibling.index++;
    model.area = areaValue;
    model.index = at;
    this._apply();
  },
} satisfies ThisType<PivotTableState>;
export interface PivotFieldAddApi {
  /** Posiziona un campo sorgente in un'area a un indice a partire da zero; se l'indice è omesso o negativo, lo aggiunge in coda. L'area dei valori ammette campi sorgente ripetuti. */
  add(
    sourceName: string,
    displayName: string,
    area: number,
    subtotal?: SubtotalType,
    index?: number,
  ): void;
}
