import {
  PivotTableFieldType,
  SubtotalType,
  SubtotalsPosition,
} from './types.ts';
import type { IDimensionSubtotalsInfo } from './types.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotSubtotalApiMethods = {
  // ------------------------------------------------------------ subtotals

  subtotalType(fieldName: string, type?: SubtotalType): SubtotalType | void {
    const model = this.fieldFor(fieldName);
    if (!model) return undefined;
    if (type === undefined) return model.subtotal;
    const previous = model.subtotal;
    model.subtotal = type;
    if (model.area !== PivotTableFieldType.valueField) {
      this.add(
        model.sourceName,
        model.displayName,
        PivotTableFieldType.valueField,
        type,
      );
      return;
    }
    // Trial parity: changing the aggregation renames an auto-named value field ('Sum of Q1' -> 'Count of Q1').
    const suffix = ` of ${model.sourceName}`;
    if (model.displayName.endsWith(suffix)) {
      const labels: Record<number, string> = {
        0: 'Average',
        1: 'Count',
        2: 'Count Numbers',
        3: 'Max',
        4: 'Min',
        5: 'Product',
        6: 'StdDev',
        7: 'StdDevp',
        8: 'Sum',
        9: 'Var',
        10: 'Varp',
      };
      const previousLabel =
        previous === undefined ? undefined : labels[previous];
      if (
        previousLabel === undefined ||
        model.displayName === `${previousLabel}${suffix}`
      )
        model.displayName = `${labels[type] ?? 'Sum'}${suffix}`;
    }
    this._apply();
  },
  subtotalPosition(
    fieldName: string,
    position: SubtotalsPosition,
  ): SubtotalsPosition | void {
    const model = this.fieldFor(fieldName);
    if (!model) return undefined;
    if (position === undefined)
      return model.isShowSubtotalTop
        ? SubtotalsPosition.top
        : SubtotalsPosition.bottom;
    model.isShowSubtotalTop = position === SubtotalsPosition.top;
    if (position === SubtotalsPosition.none) model.isShowSubtotal = false;
    else if (model.isShowSubtotal === undefined) model.isShowSubtotal = true;
    this._apply();
    return position;
  },
  subtotalVisible(fieldName: string, isVisible: boolean): boolean {
    const model = this.fieldFor(fieldName);
    if (!model) return false;
    if (isVisible === undefined) return this.subtotalShown(model);
    model.isShowSubtotal = !!isVisible;
    this._apply();
    return !!isVisible;
  },
  dimensionSubtotals(
    sourceName: string,
    info?: IDimensionSubtotalsInfo,
  ): IDimensionSubtotalsInfo | void {
    const model = this.fieldFor(sourceName);
    if (!model) return undefined;
    if (info === undefined)
      return model.dimensionSubtotals ?? { useDefault: true, types: [] };
    model.dimensionSubtotals = info;
    this._apply();
  },
} satisfies ThisType<PivotTableState>;
export interface PivotSubtotalApiApi {
  /** Legge o modifica l'aggregazione; se la imposti su un campo non appartenente all'area valori, lo sposta in tale area. */
  subtotalType(fieldName: string, type?: SubtotalType): SubtotalType | void;
  /** Imposta la posizione del subtotale; none lo nasconde e puoi ripristinarne la visibilità con subtotalVisible. */
  subtotalPosition(
    fieldName: string,
    position: SubtotalsPosition,
  ): SubtotalsPosition | void;
  subtotalVisible(fieldName: string, isVisible: boolean): boolean;
  dimensionSubtotals(
    sourceName: string,
    info?: IDimensionSubtotalsInfo,
  ): IDimensionSubtotalsInfo | void;
}
