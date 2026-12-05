import type { PivotFieldModel } from './engine.ts';
import { ALL_CAPTION } from './pivot-table-defaults.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotLayoutQueriesMethods = {
  /** The trial shows the data-field caption row for several data fields. */
  valuesRowShown(): boolean {
    return this.valuePos.display === true || this.axis.valueFields > 1;
  },
  /** Subtotals are shown for every axis field except the innermost one. */
  subtotalShown(model: PivotFieldModel): boolean {
    return model.isShowSubtotal ?? true;
  },
  isCollapsedItem(sourceName: string, item: string): boolean {
    return this.collapsed.get(sourceName)?.has(String(item)) === true;
  },
  /** Selected item of a report (page) filter, written exactly like the trial. */
  pageSelection(model: PivotFieldModel): string {
    const filter = model.labelFilter;
    if (
      filter &&
      'textItem' in filter &&
      !filter.textItem.isAll &&
      filter.textItem.list.length === 1
    )
      return String(filter.textItem.list[0]);
    return ALL_CAPTION;
  },
} satisfies ThisType<PivotTableState>;
