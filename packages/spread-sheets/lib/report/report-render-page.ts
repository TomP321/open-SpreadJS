import type { ReportState } from './report-state.ts';
import { notImplemented } from '../not-implemented.ts';
import { pageLayout } from './report-page-layout.ts';
import {
  renderHierarchyCell,
  renderHierarchyStatic,
} from './report-render-hierarchy.ts';
import { renderBoundCell } from './report-render-bound.ts';
import { renderAxisLayout } from './report-render-axes.ts';
import { renderStaticCells } from './report-render-static.ts';
import { expandAxes } from './axes.ts';
import { parseCellAddress } from './address.ts';
import { GC } from '../generated/enums.ts';

export function renderPage(this: ReportState, page: number): void {
  this.changes.clear();
  for (const [row, wasVisible] of this.collapseHiddenRows)
    this.setRowVisible(row, wasVisible);
  this.collapseHiddenRows.clear();
  for (const [column, wasVisible] of this.collapseHiddenColumns)
    this.setColumnVisible(column, wasVisible);
  this.collapseHiddenColumns.clear();
  this.collapsed.clear();
  this.collapseModes.clear();
  const entries = this.template
    .entries()
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const rowSizes = new Map<number, number>();
  const pagination = this.template.getPaginationSetting();
  const paginationAddress =
    pagination?.rowPagination &&
    parseCellAddress(pagination.rowPagination.paginationDataCell);
  const paginationRow = paginationAddress?.[0] ?? -1;
  const paginationCol = paginationAddress?.[1] ?? -1;
  const perPage = pagination?.rowPagination?.rowCountPerPage ?? 0;
  const paginatedCell = pagination?.rowPagination
    ? this.template.getTemplateCell(paginationRow, paginationCol)
    : undefined;
  const splits =
    this.mode === 'PaginatedPreview' &&
    !!pagination?.rowPagination &&
    perPage > 0 &&
    paginatedCell?.type === 'List';
  const single = this.mode !== 'Design' && !!pagination && !splits;
  // Rows inside the configured title range repeat at the top of every page and rows inside a
  // configured end range repeat at the bottom. Rows above the paginated template row that are
  // not titles belong to the first page only, rows below it (when the report splits) to the
  // last page only, like the trial. A report that fits on a single page (`paperSizePagination`,
  // column ranges, a missing/invalid row pagination) shows all rows once, in template order.
  const titleRows = (row: number): boolean =>
    !!pagination?.titleRow &&
    row >= pagination.titleRow.start &&
    row <= pagination.titleRow.end;
  const endRows = (row: number): boolean =>
    !!pagination?.endRow &&
    row >= pagination.endRow.start &&
    row <= pagination.endRow.end;
  const visibleRow = (row: number): boolean =>
    !pagination?.rowPagination ||
    single ||
    row === paginationRow ||
    (row < paginationRow
      ? titleRows(row) || page === 0
      : endRows(row) || page === Math.max(1, this.pages) - 1);
  const rowOffset = (row: number) =>
    Array.from({ length: row }, (_, key) =>
      visibleRow(key) ? Math.max(1, rowSizes.get(key) ?? 1) : 0,
    ).reduce((sum, size) => sum + size, 0);
  if (this.template.getLayoutSetting()) {
    return notImplemented(
      'GC.Spread.Report.ReportSheet.refresh layout setting',
    );
  }
  for (const [row, col] of this.generatedSpans) this.removeSpan(row, col);
  this.generatedSpans = [];
  this.clear(
    0,
    0,
    this.getRowCount(),
    this.getColumnCount(),
    3,
    GC.Spread.Sheets.StorageType.data | GC.Spread.Sheets.StorageType.style,
  );
  this.sourceCells.clear();
  this.cellOrigins.clear();
  this.contextExtents.clear();
  this.columnExtents.clear();
  this.phantomOrigins.clear();
  this.height = 1;
  this.width = 1;
  const hierarchyBinding = entries
    .find(([, , cell]) => !!cell.binding)?.[2]
    .binding?.match(/^([^\[]+)\[([^\]]+)\]$/);
  const hierarchyTable =
    hierarchyBinding && this.data?.tables[hierarchyBinding[1]!];
  const tableRows = hierarchyTable
    ? Array.from({ length: hierarchyTable.rowCount() }, (_, index) =>
        hierarchyTable.get(index)!,
      )
    : [];
  const paginating = splits;
  const { hierarchy, repeatContentGroups, pageRange } = pageLayout.call(
    this,
    entries,
    tableRows,
    page,
    paginationRow,
    paginationCol,
    paginatedCell,
    perPage,
    paginating,
    !!hierarchyTable,
    titleRows,
  );
  const viewCells = [...(this.template._viewCellStore()?.entries() ?? [])];
  const axes =
    !hierarchy &&
    this.mode !== 'Design' &&
    !pagination &&
    hierarchyTable &&
    entries.some(([, , cell]) => cell.spillDirection === 'Horizontal') &&
    viewCells.every(([row, col]) => this.template.getTemplateCell(row, col))
      ? expandAxes(entries, tableRows, this.params)
      : undefined;
  for (const [row, col, cell] of entries) {
    if (axes) continue;
    if (pagination?.rowPagination && !visibleRow(row)) continue;
    if (hierarchy && cell.binding) {
      renderHierarchyCell.call(
        this,
        row,
        col,
        cell,
        hierarchy,
        rowSizes,
        repeatContentGroups,
      );
      continue;
    }
    if (hierarchy) {
      renderHierarchyStatic.call(this, row, col, rowOffset, rowSizes);
      continue;
    }
    renderBoundCell.call(
      this,
      entries,
      row,
      col,
      cell,
      rowOffset,
      paginating,
      paginationRow,
      pageRange,
      rowSizes,
    );
  }
  if (axes) renderAxisLayout.call(this, axes);
  renderStaticCells.call(this, pagination, visibleRow, rowOffset, rowSizes);
  for (const [key, cell] of this.sourceCells) {
    if (cell.type === 'Group' && cell.initialExpansionState === 'Collapsed') {
      this.collapsed.add(key);
      this.collapseModes.set(key, 'initial');
    }
  }
  if (this.collapsed.size) this.applyCollapse();
}
