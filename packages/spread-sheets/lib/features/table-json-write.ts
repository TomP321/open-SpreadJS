import { Range, type Style } from '../primitives.ts';
import { styleToJSON, type JsonRecord } from '../serialization.ts';
import type { Table } from './tables.ts';
import { filterToJSON } from './filters.ts';

export function toJSON(table: Table, ): JsonRecord {
    // The trial re-reads the header row when a table serialises: a header cell
    // edited through the sheet API renames its table column (probe f40d-header-names).
    table._syncNamesFromHeader();
    const range = table.range();
    const result: JsonRecord = {
      name: table.tableName,
      row: range.row,
      col: range.col,
      rowCount: range.rowCount,
      colCount: range.colCount,
    };
    if (!table.options.showHeader) result.showHeader = false;
    if (table.options.showFooter) result.showFooter = true;
    if (table.options.useFooterDropDownList) result.useFooterDropDownList = true;
    if (!table.options.bandRows) result.bandRows = false;
    if (table.options.bandColumns) result.bandColumns = true;
    if (table.options.highlightFirstColumn) result.highlightFirstColumn = true;
    if (table.options.highlightLastColumn) result.highlightLastColumn = true;
    if (table.options.showResizeHandle) result.showResizeHandle = true;
    if (!table.options.allowAutoExpand) result.allowAutoExpand = false;
    if (!table.options.autoGenerateColumns) result.autoGenerateColumns = false;
    if (table.options.bindingPath) result.bindingPath = table.options.bindingPath;
    if (table.options.expandBoundRows) result.expandBoundRows = true;
    if (Object.keys(table.layoutStyles).length)
      result.layoutStyle = Object.fromEntries(
        [...table.layoutStyles].map(([index, style]) => [
          index,
          // Layout records store raw styles; serialization consumes their original properties.
          Object.fromEntries(Object.entries(style).map(([kind, value]) => [kind, styleToJSON(value as Style)])),
        ]),
      );
    // TASK 146 battery (table-chart/insertTable) + TASK 111-era trial probe (data-features test):
    // the trial ALWAYS carries the `reservedElement` member — an own key whose value stays
    // `undefined` when unset (JSON.stringify drops it, an Object.keys reader sees it). The battery
    // normalises undefined to null on BOTH sides, so the shapes agree.
    result.reservedElement = table.reservedElement;
    const styleName = table.getStyleName();
    // Supervisor probe 2026-11-30 (official, Format as Table without a style name): NO `style` key at all — unlike
    // `reservedElement`, an unset style is not kept as a value-less member (this record skips the workbook tree pass).
    if (styleName !== undefined) result.style = styleName;
    const dataRange = table.dataRange();
    table.filter.range = new Range(dataRange.row, dataRange.col, dataRange.rowCount, dataRange.colCount);
    const filterJSON = filterToJSON(table.filter, table.tableName);
    if (table.filter._hasButtons()) {
      const visible: Record<string, boolean> = {};
      for (let c = 0; c < table.colCount; c++) visible[c] = table.filter.filterButtonVisible(c) !== false;
      filterJSON.filterButtonVisibleInfo = visible;
    } else delete filterJSON.filterButtonVisibleInfo;
    result.rowFilter = filterJSON;
    result.columns = table.columns.map((column) => column.toJSON());
    return result;
}
