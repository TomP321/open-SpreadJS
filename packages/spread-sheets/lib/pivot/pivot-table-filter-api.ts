import type { PivotFieldModel } from './engine.ts';
import type {
  IPivotConditionFilterInfo,
  IPivotTextFilterInfo,
  IPivotViewSortInfo,
} from './types.ts';
import { stripFilterKind } from './pivot-table-json-utils.ts';
import { asRecord } from '../object-access.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotFilterApiMethods = {
  // ------------------------------------------------------------- filters

  fieldFor(name: string): PivotFieldModel | undefined {
    return (
      this.models.find((model) => model.displayName === name) ??
      this.models.find((model) => model.sourceName === name)
    );
  },
  labelFilter(
    fieldName: string,
    filterInfo?: (IPivotTextFilterInfo | IPivotConditionFilterInfo) | null,
  ): IPivotTextFilterInfo | IPivotConditionFilterInfo | void {
    const model = this.fieldFor(fieldName);
    if (!model) return undefined;
    if (filterInfo === undefined)
      return model.labelFilter ? stripFilterKind(model.labelFilter) : undefined;
    if (filterInfo)
      model.labelFilter = {
        ...filterInfo,
        kind: 'textItem' in filterInfo ? 'text' : 'condition',
      };
    else model.labelFilter = undefined;
    this._apply();
  },
  valueFilter(
    fieldName: string,
    filterInfo?: IPivotConditionFilterInfo | null,
  ): IPivotConditionFilterInfo | void {
    const model = this.fieldFor(fieldName);
    if (!model) return undefined;
    if (filterInfo === undefined)
      return model.valueFilter ? stripFilterKind(model.valueFilter) : undefined;
    model.valueFilter = filterInfo
      ? { ...filterInfo, kind: 'condition' }
      : undefined;
    this._apply();
  },
  // --------------------------------------------------------------- sorting

  sort(
    fieldName: string,
    sortInfo: IPivotViewSortInfo,
  ): IPivotViewSortInfo | void {
    const model = this.fieldFor(fieldName);
    if (!model) return undefined;
    if (sortInfo === undefined) return model.sortInfo;
    model.sortInfo = sortInfo;
    this._apply();
    return model.sortInfo;
  },
  autoSortState(fieldName: string, enabled?: boolean): boolean | void {
    const model = this.fieldFor(fieldName);
    if (!model) return undefined;
    if (enabled === undefined)
      return Boolean(asRecord(model).autoSort ?? false);
    asRecord(model).autoSort = enabled;
  },
} satisfies ThisType<PivotTableState>;
export interface PivotFilterApiApi {
  /** Legge o sostituisce il filtro per etichetta; null lo cancella e riscrive il report. */
  labelFilter(
    fieldName: string,
    filterInfo?: (IPivotTextFilterInfo | IPivotConditionFilterInfo) | null,
  ): IPivotTextFilterInfo | IPivotConditionFilterInfo | void;
  /** Legge o sostituisce il filtro per valore; null lo cancella e riscrive il report. */
  valueFilter(
    fieldName: string,
    filterInfo?: IPivotConditionFilterInfo | null,
  ): IPivotConditionFilterInfo | void;
  sort(
    fieldName: string,
    sortInfo: IPivotViewSortInfo,
  ): IPivotViewSortInfo | void;
  /** Legge o memorizza il flag di ordinamento automatico. @remarks Parziale: impostare il flag da solo non ordina né ricalcola il layout del report. */
  autoSortState(fieldName: string, enabled?: boolean): boolean | void;
}
