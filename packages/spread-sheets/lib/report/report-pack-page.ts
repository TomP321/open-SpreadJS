import type { ReportState, Entry, Row } from './report-state.ts';
import type { TemplateCell } from './template.ts';
import { selectRows } from './data.ts';
import { expandHierarchy, type HierarchyCell } from './hierarchy.ts';
import { chunkRecords } from './paginate.ts';
import { cellAddress } from './address.ts';

export function packPage(
  this: ReportState,
  entries: Entry[],
  tableRows: Row[],
  page: number,
  paginationRow: number,
  paginationCol: number,
  paginatedCell: TemplateCell,
  perPage: number,
  titleRows: (row: number) => boolean,
  hierarchy: Map<string, HierarchyCell[]> | undefined,
): {
  hierarchy: Map<string, HierarchyCell[]> | undefined;
  repeatContentGroups: { field: string; cell: TemplateCell }[];
} {
  let repeatContentGroups: { field: string; cell: TemplateCell }[] = [];
  // Group blocks beside the paginated list: the page keeps its own records expanded with
  // their groups, and (when the pagination row is a title row) after the first page the
  // first group block repeats above them, like the trial.
  const anchorAddress = cellAddress(paginationRow, paginationCol);
  const sorted = [...entries].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const parentOf = (cell: TemplateCell): TemplateCell | undefined => {
    const position = sorted.findIndex(([, , entry]) => entry === cell);
    const context = cell.context?.vertical;
    if (context === 'None') return undefined;
    if (context)
      return sorted.find(
        ([row, col]) => cellAddress(row, col) === context.toUpperCase(),
      )?.[2];
    for (let above = position - 1; above >= 0; above--)
      if (sorted[above]![2].type !== 'Summary') return sorted[above]![2];
    return undefined;
  };
  const chainGroups: { field: string; cell: TemplateCell }[] = [];
  let node = parentOf(paginatedCell!);
  while (node && node.type === 'Group') {
    const [row] = entries.find(([, , entry]) => entry === node)!;
    const field = node.binding?.match(/^([^\[]+)\[([^\]]+)\]$/)?.[2];
    if (!field || row !== paginationRow) break;
    chainGroups.push({ field, cell: node });
    node = parentOf(node);
  }
  const dataEntries = entries.filter(
    ([, , cell]) =>
      !!cell.binding &&
      ['Group', 'List', 'Summary'].includes(cell.type) &&
      (!cell.spillDirection || cell.spillDirection === 'Vertical'),
  );
  const full = expandHierarchy(dataEntries, tableRows, this.params);
  const leafRecords = full
    ? (full.get(anchorAddress) ?? []).flatMap((item) => item.rows ?? [])
    : [];
  if (leafRecords.length) {
    const segments = chunkRecords(leafRecords, perPage);
    this.pages = segments.length;
    const segment = segments[Math.min(page, segments.length - 1)]!;
    const pageRecords = segment.records;
    repeatContentGroups = chainGroups.filter(
      (group) => group.cell.repeatContentWhenPaging === true,
    );
    hierarchy = expandHierarchy(dataEntries, pageRecords, this.params);
    if (
      hierarchy &&
      segment.start > 0 &&
      chainGroups.length &&
      titleRows(paginationRow)
    ) {
      const outer = chainGroups[chainGroups.length - 1]!;
      const firstValue = leafRecords[0]![outer.field];
      let firstEnd = leafRecords.length;
      for (let i = 0; i < leafRecords.length; i++)
        if (!Object.is(leafRecords[i]![outer.field], firstValue)) {
          firstEnd = i;
          break;
        }
      const titleEntries = dataEntries.filter(([row]) => row === paginationRow);
      const titleLayout = expandHierarchy(
        titleEntries,
        leafRecords.slice(0, firstEnd),
        this.params,
      );
      if (titleLayout) {
        const height =
          Math.max(
            paginationRow + 1,
            ...[...titleLayout.values()]
              .flat()
              .map((item) => item.row + item.rowCount),
          ) - paginationRow;
        const merged = new Map<string, HierarchyCell[]>(titleLayout);
        for (const [key, items] of hierarchy) {
          const list = merged.get(key) ?? [];
          for (const item of items)
            list.push({ ...item, row: item.row + height });
          merged.set(key, list);
        }
        hierarchy = merged;
      }
    }
  } else {
    this.pages = Math.max(
      1,
      Math.ceil(
        selectRows(tableRows, paginatedCell!, this.params).length / perPage,
      ),
    );
  }
  return { hierarchy, repeatContentGroups };
}
