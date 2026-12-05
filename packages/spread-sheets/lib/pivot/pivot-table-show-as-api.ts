import { asRecord } from '../object-access.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotShowAsApiMethods = {
  showDataAs(
    fieldName: string,
    showDataAsInfo?: {
      showDataAs: number;
      baseFieldName?: string;
      baseFieldItemType?: number;
      baseFieldItem?: string;
    },
  ): unknown {
    const model = this.fieldFor(fieldName);
    if (!model) return undefined;
    if (showDataAsInfo === undefined)
      return model.showDataAsInfo ?? { showDataAs: 0 };
    asRecord(model).showDataAsInfo = showDataAsInfo;
    /* TASK 116 (re-measured on the trial, apps/designer-compare 5188): `showDataAs` writes the
     * raw ratio into the cells and changes NOTHING else — no number format is attached
     * (trial `getCell().formatter()` stays undefined and the grid shows `0.189873…`).
     * Round 2 assumed a default "0.00%"; the fresh probe disproves it, so the format belongs to
     * the Value Field Settings dialog only (`_fieldFormatter`). */
    if (asRecord(model)._pctFormatterAuto) {
      asRecord(model).formatter = undefined;
      asRecord(model)._pctFormatterAuto = false;
    }
    this._showDataAsList = this._showDataAsList.filter(
      (entry) => entry.valueFieldName !== fieldName,
    );
    this._showDataAsList.push({ valueFieldName: fieldName, showDataAsInfo });
    this._apply();
  },
} satisfies ThisType<PivotTableState>;
export interface PivotShowAsApiApi {
  /** Legge o imposta la trasformazione dei valori; i rapporti risultanti sono numeri grezzi, non formattati automaticamente come percentuali. */
  showDataAs(
    fieldName: string,
    showDataAsInfo?: {
      showDataAs: number;
      baseFieldName?: string;
      baseFieldItemType?: number;
      baseFieldItem?: string;
    },
  ): unknown;
}
