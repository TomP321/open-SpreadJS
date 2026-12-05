import type { ReportState, Entry, Row } from './report-state.ts';
import type { TemplateCell } from './template.ts';
import { selectRows } from './data.ts';
import { expandHierarchy } from './hierarchy.ts';
import { packPage } from './report-pack-page.ts';

export function pageLayout(
  this: ReportState,
  entries: Entry[],
  tableRows: Row[],
  page: number,
  paginationRow: number,
  paginationCol: number,
  paginatedCell: TemplateCell | undefined,
  perPage: number,
  paginating: boolean,
  hasHierarchyTable: boolean,
  titleRows: (row: number) => boolean,
) {
  // Trial observations (TASK 48 probes `report-pgcheck2..6`, `gb1..gb7`):
  // - Only a `List` pagination data cell splits pages (a group data cell keeps the whole
  //   report on one page).
  // - Records always pack strictly in data order, `perPage` per page; group boundaries never
  //   force an early break and `paginateBeforeRow` showed no packing effect (gb3: a page
  //   holds a group's tail and the next group's head; gb5 == gb1 with and without it).
  // - Every data cell on the pagination row takes the same sequential record slice
  //   (`city8perPage3`: pages A,B,C / D,A,B / C,D).
  // - When the title range covers the pagination row, each page after the first starts with
  //   the full expansion of the first group block of that row (gb1/gb2/gb3/gb6: the whole
  //   first group repeats, then the page's own records follow).
  const rootDataCell = entries
    .filter(([, , cell]) => cell.type !== 'Summary' && cell.binding)
    .sort((a, b) => a[0] - b[0] || a[1] - b[1])[0];
  const packMode =
    paginating &&
    hasHierarchyTable &&
    entries.some(
      ([row, col, cell]) =>
        cell.type === 'Group' &&
        cell.binding &&
        row === paginationRow &&
        col < paginationCol,
    );
  const parityMode =
    paginating && !packMode && !!rootDataCell && hasHierarchyTable;
  const fullLayout =
    this.mode !== 'Design' &&
    hasHierarchyTable &&
    !parityMode &&
    entries.every(([row, col]) => !this.template.getSpan(row, col))
      ? expandHierarchy(entries, tableRows, this.params)
      : undefined;
  let hierarchy = fullLayout;
  let repeatContentGroups: { field: string; cell: TemplateCell }[] = [];
  let pageRange: [number, number] | undefined;
  this.pages = 1;
  if (paginating && parityMode) {
    const rootRows = selectRows(tableRows, rootDataCell![2], this.params);
    const chunks = Math.max(1, Math.ceil(rootRows.length / perPage));
    this.pages = chunks;
    pageRange = this.singleColumnPageRange(
      page,
      chunks,
      rootRows.length,
      perPage,
    );
  } else if (paginating && packMode) {
    ({ hierarchy, repeatContentGroups } = packPage.call(
      this,
      entries,
      tableRows,
      page,
      paginationRow,
      paginationCol,
      paginatedCell!,
      perPage,
      titleRows,
      hierarchy,
    ));
  } else if (paginating) {
    this.pages = Math.max(
      1,
      Math.ceil(
        selectRows(tableRows, paginatedCell!, this.params).length / perPage,
      ),
    );
  }
  return { hierarchy, repeatContentGroups, pageRange };
}
