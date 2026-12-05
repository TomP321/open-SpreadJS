import type { Table } from './shared.ts';

/** Style-option checkbox commands ↔ the table's option flag (trial's mapping). */
export const tableStyleFlags: Record<string, string> = {
  tableStyleHeaderRow: 'showHeader',
  tableStyleBandedRows: 'bandRows',
  tableStyleBandedColumns: 'bandColumns',
  tableStyleFirstColumn: 'highlightFirstColumn',
  tableStyleLastColumn: 'highlightLastColumn',
  tableStyleResizeHandler: 'showResizeHandle',
  tableStyleFilterButton: 'filterButtonVisible',
  tableStyleTotalRowList: 'useFooterDropDownList',
  tableAllowAutoExpand: 'allowAutoExpand',
};

export function tableFlag(table: Table, key: string): boolean {
  switch (key) {
    case 'showHeader':
      return !!table.showHeader();
    case 'bandRows':
      return !!table.bandRows();
    case 'bandColumns':
      return !!table.bandColumns();
    case 'highlightFirstColumn':
      return !!table.highlightFirstColumn();
    case 'highlightLastColumn':
      return !!table.highlightLastColumn();
    case 'showResizeHandle':
      return !!table.showResizeHandle();
    case 'filterButtonVisible':
      return !!table.filterButtonVisible();
    case 'useFooterDropDownList':
      return !!table.useFooterDropDownList();
    case 'allowAutoExpand':
      return !!table.allowAutoExpand();
    default:
      return false;
  }
}

/** Writes one table style flag through the public Table API. */
export function setTableFlag(table: Table, key: string, value: boolean): void {
  switch (key) {
    case 'showHeader':
      table.showHeader(value);
      break;
    case 'bandRows':
      table.bandRows(value);
      break;
    case 'bandColumns':
      table.bandColumns(value);
      break;
    case 'highlightFirstColumn':
      table.highlightFirstColumn(value);
      break;
    case 'highlightLastColumn':
      table.highlightLastColumn(value);
      break;
    case 'showResizeHandle':
      table.showResizeHandle(value);
      break;
    /* `filterButtonVisible()` doubles as the getter (no argument) in the contract. */
    case 'filterButtonVisible':
      table.filterButtonVisible(value);
      break;
    case 'useFooterDropDownList':
      table.useFooterDropDownList(value);
      break;
    case 'allowAutoExpand':
      table.allowAutoExpand(value);
      break;
    default:
      break;
  }
}
