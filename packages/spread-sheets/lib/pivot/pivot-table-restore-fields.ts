import { PivotTableFieldType } from './types.ts';
import { subtotalFromName } from './pivot-table-json-utils.ts';
import { SHOW_DATA_AS_NAMES } from './pivot-table-show-as-names.ts';
import { asRecord } from '../object-access.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotRestoreFieldsMethods = {
  /** @internal rebuild areas/items from a trial-shape pivotTables entry
   * plus its workbook `pivotCaches` record. */
  _restoreFields(
    entry: Record<string, unknown>,
    cache: Record<string, unknown> | undefined,
  ): void {
    this.restoreGroupingAndCalc(cache);
    this.views._restore(entry.views);
    const fields: Record<string, unknown>[] = Array.isArray(entry.fields)
      ? entry.fields
      : [];
    const sourceNameByIndex = new Map<number, string>();
    for (const field of fields)
      sourceNameByIndex.set(Number(field.fld), String(field.name));
    const areas: [string, PivotTableFieldType][] = [
      ['rowFields', PivotTableFieldType.rowField],
      ['columnFields', PivotTableFieldType.columnField],
      ['pageFields', PivotTableFieldType.filterField],
    ];
    for (const [key, area] of areas) {
      const list: unknown[] = Array.isArray(entry[key]) ? entry[key] : [];
      list.forEach((raw, order) => {
        // The trial writes `pageFields` as full field definitions.
        // Object-form page field entries carry the field index as a dynamic property.
        const fieldIndex =
          raw && typeof raw === 'object'
            ? Number((raw as Record<string, unknown>).fld)
            : Number(raw);
        const sourceName = sourceNameByIndex.get(fieldIndex);
        if (!sourceName) return;
        const model = this.models.find((m) => m.sourceName === sourceName);
        if (!model) return;
        model.area = area;
        model.index = order;
      });
    }
    const dataFields: Record<string, unknown>[] = Array.isArray(
      entry.dataFields,
    )
      ? entry.dataFields
      : [];
    dataFields.forEach((dataField, order) => {
      const sourceName = sourceNameByIndex.get(Number(dataField.fld));
      if (!sourceName) return;
      this.add(
        sourceName,
        String(dataField.name ?? sourceName),
        PivotTableFieldType.valueField,
        subtotalFromName(dataField.subtotal),
        order,
      );
      // TASK 116: restore the show-as mode written as the trial's enum name.
      const mode =
        typeof dataField.showDataAs === 'string'
          ? Number(
              Object.keys(SHOW_DATA_AS_NAMES).find(
                (key) => SHOW_DATA_AS_NAMES[key] === dataField.showDataAs,
              ) ?? 0,
            )
          : undefined;
      if (mode)
        this.showDataAs(String(dataField.name ?? sourceName), {
          showDataAs: mode,
        });
    });
    // item order (trial `fields[].items`) doubles as sort/label-filter state
    for (const field of fields) {
      const sourceName = String(field.name);
      const model = this.models.find((m) => m.sourceName === sourceName);
      if (!model || !Array.isArray(field.items)) continue;
      const cacheField =
        this.cache.fields[this.cache.fieldIndex.get(sourceName)!];
      if (!cacheField) continue;
      const order: string[] = [];
      const visible: string[] = [];
      let collapsedAny = false;
      const items: Record<string, unknown>[] = field.items;
      for (const item of items) {
        if (item.type === 'default') continue;
        const text = cacheField.items[Number(item.indexValue)];
        if (text === undefined) continue;
        order.push(text);
        if (item.hidden === true) continue;
        visible.push(text);
        if (item.collapse === true) collapsedAny = true;
      }
      if (order.length) model.itemOrder = order;
      if (visible.length && visible.length !== order.length)
        model.labelFilter = {
          textItem: { list: visible, isAll: false },
          kind: 'text',
        };
      if (collapsedAny) {
        const set = this.collapsed.get(sourceName) ?? new Set<string>();
        for (const item of items)
          if (item.collapse === true)
            set.add(cacheField.items[Number(item.indexValue)]!);
        this.collapsed.set(sourceName, set);
      }
      if (typeof field.sortType === 'string') {
        let sortType = 0;
        if (field.sortType === 'descending') sortType = 1;
        else if (field.sortType === 'manual') sortType = 2;
        model.sortInfo = { sortType };
      }
      if (typeof field.subtotalTop === 'boolean')
        model.isShowSubtotalTop = field.subtotalTop;
      // TASK 116: restore the field's dialog number format (trial `numberFormat`).
      if (
        typeof field.numberFormat === 'string' &&
        field.numberFormat &&
        field.numberFormat !== 'General'
      )
        asRecord(model).formatter = field.numberFormat;
    }
    this.restorePivotFilters(entry, cache);
    void cache;
    this._apply();
  },
} satisfies ThisType<PivotTableState>;
export interface PivotRestoreFieldsApi {
  /** @internal rebuild areas/items from a trial-shape pivotTables entry
   * plus its workbook `pivotCaches` record. */
  _restoreFields(
    entry: Record<string, unknown>,
    cache: Record<string, unknown> | undefined,
  ): void;
}
