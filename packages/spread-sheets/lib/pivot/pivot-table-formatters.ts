import { asRecord } from '../object-access.ts';
import { PivotTableFieldType, SubtotalType } from './types.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotFormattersMethods = {
  /**
   * @internal Designer support (TASK 47): the dialog number format of one field.
   * Value fields: set via Value Field Settings > Number Format (applied to the
   * value/subtotal/grand cells of that value field). Other fields: Field
   * Settings > Label Format (applied to the field's row-label cells — the
   * formatter only, like the trial's label formatter for text columns).
   */
  _fieldFormatter(fieldName: string, formatter?: string | null): string | undefined {
    const model = this.fieldFor(fieldName);
    if (!model) return undefined;
    const store = asRecord(model);
    if (formatter === undefined) return (store.formatter as string | null | undefined) ?? undefined;
    store.formatter = formatter && formatter !== 'General' ? formatter : null;
    this._apply();
    return (store.formatter as string | null | undefined) ?? undefined;
  },
  /** @internal formatter of the value field a layout node shows (name + subtotal match). */
  formatterForValue(valueInfo?: { sourceName: string; subtotalType: SubtotalType }): string | undefined {
    if (!valueInfo) return undefined;
    for (const model of this.models) {
      if (model.area === PivotTableFieldType.valueField && model.subtotal === valueInfo.subtotalType
        && (model.sourceName === valueInfo.sourceName || model.displayName === valueInfo.sourceName)) {
        return asRecord(model).formatter as string | undefined;
      }
    }
    return undefined;
  },
  /** @internal formatter of the row-field model a row-label cell belongs to. */
  formatterForLabel(fieldInfos?: { fieldName: string }[]): string | undefined {
    for (const info of fieldInfos ?? []) {
      const model = this.models.find((candidate) => candidate.displayName === info.fieldName || candidate.sourceName === info.fieldName);
      const fmt = model && (asRecord(model).formatter as string | undefined);
      if (fmt) return fmt;
    }
    return undefined;
  },
} satisfies ThisType<PivotTableState>;
export interface PivotFormattersApi {
  /**
   * @internal Designer support (TASK 47): the dialog number format of one field.
   * Value fields: set via Value Field Settings > Number Format (applied to the
   * value/subtotal/grand cells of that value field). Other fields: Field
   * Settings > Label Format (applied to the field's row-label cells — the
   * formatter only, like the trial's label formatter for text columns).
   */
  _fieldFormatter(fieldName: string, formatter?: string | null): string | undefined;
}
