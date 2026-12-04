import type { JsonRecord } from '../serialization.ts';
import type { Table } from './tables.ts';
import { TableColumn, TableThemes, objectRecord, themeByName, type TableTheme } from './table-style.ts';
import { filterFromJSON } from './filters.ts';


export function fromJSON(table: Table, settings: object): void {
    const json = objectRecord(settings);
    table.parsedFromJSON = true;
    table.reservedElement = json.reservedElement;
    table.tableName = String(json.name ?? table.tableName);
    table.col = Number(json.col ?? 0);
    table.colCount = Number(json.colCount ?? 1);
    table.options.showHeader = json.showHeader !== false;
    table.options.showFooter = json.showFooter === true;
    const totalRows = Number(json.rowCount ?? 1);
    table.row = Number(json.row ?? 0) + (table.options.showHeader ? 1 : 0);
    table.rowCount = Math.max(
      0,
      totalRows - (table.options.showHeader ? 1 : 0) - (table.options.showFooter ? 1 : 0),
    );
    table.options.useFooterDropDownList = json.useFooterDropDownList === true;
    table.options.bandRows = json.bandRows !== false;
    table.options.bandColumns = json.bandColumns === true;
    table.options.highlightFirstColumn = json.highlightFirstColumn === true;
    table.options.highlightLastColumn = json.highlightLastColumn === true;
    table.options.showResizeHandle = json.showResizeHandle === true;
    table.options.allowAutoExpand = json.allowAutoExpand !== false;
    table.options.autoGenerateColumns = json.autoGenerateColumns !== false;
    table.options.bindingPath = String(json.bindingPath ?? '');
    table.options.expandBoundRows = json.expandBoundRows === true;
    table.tableStyle = themeByName(String(json.style ?? 'medium2')) ?? (TableThemes.medium2 as TableTheme);
    table.filter = filterFromJSON(json.rowFilter ?? {}, true);
    table.columns = [];
    for (const raw of Array.isArray(json.columns) ? json.columns : []) {
      const column = new TableColumn(Number(objectRecord(raw).id ?? table.columns.length + 1));
      column.fromJSON(raw as object);
      table.columns.push(column);
    }
    if (!table.columns.length) table.resetColumns();
    const layout = json.layoutStyle as JsonRecord | undefined;
    table.layoutStyles.clear();
    if (layout)
      for (const [index, style] of Object.entries(layout))
        table.layoutStyles.set(Number(index), style as JsonRecord);
}
