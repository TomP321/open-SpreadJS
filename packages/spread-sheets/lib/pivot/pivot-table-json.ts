import { indexToLetters } from './source.ts';
import {
  GrandTotalPosition,
  PivotTableFieldType,
  PivotTableLayoutType,
} from './types.ts';
import { jsonFields } from './pivot-table-json-fields.ts';
import { capitalize, ooxmlSubtotal } from './pivot-table-json-utils.ts';
import { VALUES_CAPTION } from './pivot-table-defaults.ts';
import { SHOW_DATA_AS_NAMES } from './pivot-table-show-as-names.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotJsonMethods = {
  // ---------------------------------------------------- internal OOXML-ish

  /** Trial-compatible `sheet.toJSON().pivotTables[i]` entry. */
  _toJSON(): Record<string, unknown> {
    const options = this.options;
    const range = this.getRange();
    const ref = range.content
      ? `${indexToLetters(range.content.col)}${range.content.row + 1}:${indexToLetters(range.content.col + range.content.colCount - 1)}${range.content.row + range.content.rowCount}`
      : '';
    const axis = this.axis;
    const grandPosition = options.grandTotalPosition ?? GrandTotalPosition.both;
    const tabularLayout = this.layout === PivotTableLayoutType.tabular;
    const compactLayout = this.layout === PivotTableLayoutType.compact;
    const cacheFields = this.cache.fields.map((field) => field.name);

    const pivotFilters: Record<string, unknown>[] = [];
    const fields = jsonFields.call(
      this,
      cacheFields,
      compactLayout,
      tabularLayout,
      pivotFilters,
    );
    const list = (area: PivotTableFieldType): number[] =>
      this.areaFields(area)
        .map((model) => cacheFields.indexOf(model.sourceName))
        .filter((index) => index >= 0);
    const columnFields = [
      ...(axis.valuesOuter ? [-2] : []),
      ...list(PivotTableFieldType.columnField),
    ];
    return {
      outline: !tabularLayout,
      outlineData: !tabularLayout,
      ...(compactLayout ? {} : { compact: false, compactData: false }),
      name: this.pivotName,
      multipleFieldFilters: !!options.allowMultipleFiltersPerField,
      styleName: `PivotStyle${capitalize(this.themeKey)}`,
      showRowHeaders: options.showRowHeader !== false,
      showColHeaders: options.showColumnHeader !== false,
      showRowStripes: !!options.bandRows,
      showColStripes: !!options.bandColumns,
      pageOverThenDown: options.displayFieldsInPageFilterArea === 1,
      pageWrap: options.reportFilterFieldsPerColumn ?? 0,
      showFilter: options.showFilter !== false,
      showDrill: options.showDrill !== false,
      showMissing: options.showMissing !== false,
      ...(options.missingCaption
        ? { missingCaption: String(options.missingCaption) }
        : {}),
      showToolTip: options.showToolTip !== false,
      fillDownLabels: !!options.fillDownLabels,
      indent: 0,
      mergeItem: !!options.mergeItem,
      dataCaption: VALUES_CAPTION,
      showError: !!options.isShowErrorValue,
      showDataTips: true,
      showHeaders: options.showHeaders !== false,
      enableDataValueEditing: !!options.enableDataValueEditing,
      hideValuesRow: true,
      views: this.views
        ._list()
        .map((view) => ({ name: view.name, config: view.config })),
      altText: '',
      altTextSummary: '',
      createdVersion: 6,
      firstHeaderRow: axis.valueFields > 1 && axis.colFields === 0 ? 0 : 1,
      firstDataRow: axis.headerRows,
      firstDataCol: axis.labelCols,
      ...((grandPosition & GrandTotalPosition.row) === 0
        ? { rowGrandTotals: false }
        : {}),
      ...((grandPosition & GrandTotalPosition.col) === 0
        ? { colGrandTotals: false }
        : {}),
      rowPageCount: list(PivotTableFieldType.filterField).length,
      colPageCount: 1,
      ref,
      formats: [],
      pivotTableConditionFormats: [],
      cacheId: this.cacheId,
      fields,
      columnFields,
      rowFields: list(PivotTableFieldType.rowField),
      pageFields: this.areaFields(PivotTableFieldType.filterField)
        .map((model) => fields[cacheFields.indexOf(model.sourceName)])
        .filter((entry) => entry !== undefined),
      dataFields: this.areaFields(PivotTableFieldType.valueField)
        .map((model) => ({
          name: model.displayName,
          subtotal: ooxmlSubtotal(model.subtotal),
          fld: cacheFields.indexOf(model.sourceName),
          // TASK 116 (trial measurement): the show-as mode is carried as the enum NAME on the
          // dataFields entry (`showDataAs:"percentOfTotal"` for % of Grand Total).
          ...(() => {
            const mode = model.showDataAsInfo?.showDataAs ?? 0;
            return mode
              ? { showDataAs: SHOW_DATA_AS_NAMES[mode] ?? 'normal' }
              : {};
          })(),
        }))
        .filter((entry) => entry.fld >= 0),
      ...(pivotFilters.length ? { pivotFilters } : {}),
      rowItems: this.rowItemsJson(),
      columnItems: this.columnItemsJson(),
      subtotalsOnTopDefault: false,
      insertBlankRowDefault: false,
      showLastColumn: true,
    };
  },
} satisfies ThisType<PivotTableState>;
export interface PivotJsonApi {
  /** Trial-compatible `sheet.toJSON().pivotTables[i]` entry. */
  _toJSON(): Record<string, unknown>;
}
