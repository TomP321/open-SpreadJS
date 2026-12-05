import type { ReportState, Row, Entry } from './report-state.ts';
import type { TemplateCell } from './template.ts';
import { selectRows } from './data.ts';
import { cellAddress } from './address.ts';
import { notImplemented } from '../not-implemented.ts';
import { renderGroup } from './report-render-group.ts';
import { renderValues } from './report-render-values.ts';

export function renderBoundCell(
  this: ReportState,
  entries: Entry[],
  row: number,
  col: number,
  cell: TemplateCell,
  rowOffset: (row: number) => number,
  paginating: boolean,
  paginationRow: number,
  pageRange: [number, number] | undefined,
  rowSizes: Map<number, number>,
): void {
  const leftGroup = entries.find(
    ([r, c, entry]) => r === row && c < col && entry.type === 'Group',
  );
  const groupAddress = leftGroup ? cellAddress(row, leftGroup[1]) : undefined;
  if (
    cell.context &&
    Object.values(cell.context).some(
      (value) => value !== 'None' && value !== groupAddress,
    )
  ) {
    return notImplemented('GC.Spread.Report.ReportSheet.refresh context');
  }
  const baseRow = this.mode === 'Design' ? row : rowOffset(row);
  const match = cell.binding?.match(/^([^\[]+)\[([^\]]+)\]$/);
  const table = match && this.data?.tables[match[1]!];
  let rows: Row[] = selectRows(
    table
      ? Array.from({ length: table.rowCount() }, (_, index) =>
          table.get(index)!,
        )
      : [],
    cell,
    this.params,
  );
  if (paginating && row === paginationRow && pageRange && match)
    rows = rows.slice(pageRange[0], pageRange[1]);
  const leftMatch = leftGroup?.[2].binding?.match(/^([^\[]+)\[([^\]]+)\]$/);
  if (
    (cell.type === 'List' || cell.type === 'Group') &&
    cell.context?.vertical !== 'None' &&
    leftMatch &&
    match &&
    leftMatch[1] === match[1]
  ) {
    const keys = [...new Set(rows.map((item) => item[leftMatch[2]!]))];
    rows = keys.flatMap((key) =>
      rows.filter((item) => item[leftMatch[2]!] === key),
    );
  }
  let values: unknown[] = match
    ? rows.map((item) => item[match[2]!])
    : [this.template.getValue(row, col)];
  if (cell.type === 'Group') {
    if (
      leftMatch &&
      match &&
      leftMatch[1] === match[1] &&
      cell.context?.vertical !== 'None'
    ) {
      const keys = [...new Set(rows.map((item) => item[leftMatch[2]!]))];
      values = keys.flatMap((key) => [
        ...new Set(
          rows
            .filter((item) => item[leftMatch[2]!] === key)
            .map((item) => item[match[2]!]),
        ),
      ]);
    } else values = [...new Set(values)];
  }
  if (cell.type === 'Summary') {
    const group = entries.find(
      ([r, c, entry]) =>
        r === row &&
        c < col &&
        (entry.type === 'Group' || entry.type === 'List') &&
        cell.context?.vertical !== 'None',
    );
    const groupMatch = group?.[2].binding?.match(/^([^\[]+)\[([^\]]+)\]$/);
    let subsets: Row[][];
    if (groupMatch && match && groupMatch[1] === match[1]) {
      if (group?.[2].type === 'List') subsets = rows.map((item) => [item]);
      else
        subsets = [...new Set(rows.map((item) => item[groupMatch[2]!]))].map(
          (key) => rows.filter((item) => item[groupMatch[2]!] === key),
        );
    } else subsets = [rows];
    values = subsets.map((subset) => {
      const items = subset.map((item) => (match ? item[match[2]!] : undefined));
      const numbers = items.filter(
        (value): value is number => typeof value === 'number',
      );
      const sum = numbers.reduce((a, b) => a + b, 0);
      // Evaluate each aggregate guard in the original order, including property reads.
      switch (true) {
        case cell.aggregate === 'Count':
          return items.length;
        case cell.aggregate === 'Avg':
          return sum / numbers.length;
        case cell.aggregate === 'Max':
          return Math.max(...numbers);
        case cell.aggregate === 'Min':
          return Math.min(...numbers);
        default:
          return sum;
      }
    });
  }
  if (
    renderGroup.call(
      this,
      entries,
      row,
      col,
      cell,
      baseRow,
      rows,
      match,
      rowSizes,
    )
  )
    return;
  renderValues.call(this, row, col, cell, baseRow, values, rowSizes);
}
