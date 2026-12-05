import type { ReportState, Row, Entry } from './report-state.ts';
import type { TemplateCell } from './template.ts';

export function renderGroup(
  this: ReportState,
  entries: Entry[],
  row: number,
  col: number,
  cell: TemplateCell,
  baseRow: number,
  rows: Row[],
  match: RegExpMatchArray | null | undefined,
  rowSizes: Map<number, number>,
): boolean {
  const nextGroup = entries.find(
    ([r, c, entry]) =>
      r === row &&
      c > col &&
      entry.context?.vertical !== 'None' &&
      (entry.type === 'Group' || entry.type === 'List'),
  );
  if (
    this.mode !== 'Design' &&
    cell.type === 'Group' &&
    nextGroup &&
    match &&
    cell.spillDirection !== 'Horizontal'
  ) {
    const nextMatch = nextGroup[2].binding?.match(/^([^\[]+)\[([^\]]+)\]$/);
    if (nextMatch && nextMatch[1] === match[1]) {
      const groups = [...new Set(rows.map((item) => item[match[2]!]))];
      let offset = 0;
      for (const group of groups) {
        const groupRows = rows.filter((item) => item[match[2]!] === group);
        const size =
          nextGroup[2].type === 'List'
            ? groupRows.length
            : new Set(groupRows.map((item) => item[nextMatch[2]!])).size;
        if (baseRow + offset + size > this.getRowCount())
          this.setRowCount(baseRow + offset + size);
        if (col >= this.getColumnCount()) this.setColumnCount(col + 1);
        this.setValue(baseRow + offset, col, group);
        const style = this.template.getStyle(row, col);
        if (style) this.setStyle(baseRow + offset, col, style);
        const rowHeight = this.template.getRowHeight(row);
        if (rowHeight !== undefined) {
          for (let i = 0; i < size; i++)
            this.setRowHeight(baseRow + offset + i, rowHeight);
        }
        const columnWidth = this.template.getColumnWidth(col);
        if (columnWidth !== undefined) this.setColumnWidth(col, columnWidth);
        this.recordOrigin(row, col, baseRow + offset, col);
        this.sourceCells.set(`${baseRow + offset},${col}`, cell);
        if (size > 1) {
          this.addSpan(baseRow + offset, col, size, 1);
          this.generatedSpans.push([baseRow + offset, col]);
        }
        offset += size;
      }
      rowSizes.set(row, Math.max(rowSizes.get(row) ?? 1, offset));
      this.height = Math.max(this.height, baseRow + offset);
      this.width = Math.max(this.width, col + 1);
      return true;
    }
  }
  return false;
}
