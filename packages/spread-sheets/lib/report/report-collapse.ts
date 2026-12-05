import type { ReportState } from './report-state.ts';
import type { TemplateCell } from './template.ts';

export function toggleCollapseState(
  this: ReportState,
  row: number,
  col: number,
  targetState: 'Collapsed' | 'Expanded' | undefined,
  recursive: boolean,
): void {
  const entries = this.template.entries();
  const key = `${row},${col}`;
  if (this.sourceCells.get(key)?.type !== 'Group') return;
  const collapse =
    targetState === undefined
      ? !this.collapsed.has(key)
      : targetState === 'Collapsed';
  const span = this.getSpan(row, col);
  const end = row + (this.contextExtents.get(key) ?? span?.rowCount ?? 1);
  const parents = this.contextParents();
  const root = this.sourceCells.get(key);
  const descendsFromRoot = (cell: TemplateCell): boolean => {
    const seen = new Set<TemplateCell>([cell]);
    const queue = [...(parents.get(cell) ?? [])];
    while (queue.length) {
      const parent = queue.pop()!;
      if (parent === root) return true;
      if (seen.has(parent)) continue;
      seen.add(parent);
      queue.push(...(parents.get(parent) ?? []));
    }
    return false;
  };
  const hasChild = (cell: TemplateCell): boolean =>
    entries.some(([, , entry]) => parents.get(entry)?.has(cell));
  const targets = recursive
    ? [...this.sourceCells]
        .filter(([candidate, cell]) => {
          // Keys are written internally in row,column form.
          const [r, c] = candidate.split(',').map(Number) as [number, number];
          return (
            cell.type === 'Group' &&
            r >= row &&
            r < end &&
            c >= col &&
            (candidate === key || (hasChild(cell) && descendsFromRoot(cell)))
          );
        })
        .map(([candidate]) => candidate)
    : [key];
  for (const target of targets) {
    if (collapse) {
      this.collapsed.add(target);
      this.collapseModes.set(target, target === key ? 'toggle' : 'descendant');
    } else {
      this.collapsed.delete(target);
      this.collapseModes.delete(target);
    }
  }
  this.applyCollapse();
}

export function applyCollapse(this: ReportState): void {
  for (const [hiddenRow, wasVisible] of this.collapseHiddenRows)
    this.setRowVisible(hiddenRow, wasVisible);
  this.collapseHiddenRows.clear();
  for (const [hiddenColumn, wasVisible] of this.collapseHiddenColumns)
    this.setColumnVisible(hiddenColumn, wasVisible);
  this.collapseHiddenColumns.clear();
  for (const collapsed of this.collapsed) {
    // Keys are written internally in row,column form.
    const [row, column] = collapsed.split(',').map(Number) as [number, number];
    const span = this.getSpan(row, column);
    const extent = this.contextExtents.get(collapsed) ?? span?.rowCount ?? 1;
    for (let hiddenRow = row + 1; hiddenRow < row + extent; hiddenRow++) {
      if (!this.collapseHiddenRows.has(hiddenRow))
        this.collapseHiddenRows.set(hiddenRow, this.getRowVisible(hiddenRow));
      this.setRowVisible(hiddenRow, false);
    }
    const cell = this.sourceCells.get(collapsed);
    if (
      !cell ||
      cell.spillDirection !== 'Horizontal' ||
      cell.context?.vertical !== 'None'
    )
      continue;
    const mode = this.collapseModes.get(collapsed) ?? 'descendant';
    if (mode === 'descendant') continue;
    const columns = [...this.sourceCells]
      .filter(([, other]) => other === cell)
      .map(([key]) => Number(key.split(',')[1]))
      .sort((a, b) => a - b);
    // A collapsed instance of a horizontal group hides the instance columns to its left;
    // the last instance therefore keeps its own column, like the trial.
    const from = columns[0]!;
    const to = column - 1;
    for (let hiddenColumn = from; hiddenColumn <= to; hiddenColumn++) {
      if (!this.collapseHiddenColumns.has(hiddenColumn))
        this.collapseHiddenColumns.set(
          hiddenColumn,
          this.getColumnVisible(hiddenColumn),
        );
      this.setColumnVisible(hiddenColumn, false);
    }
  }
}
