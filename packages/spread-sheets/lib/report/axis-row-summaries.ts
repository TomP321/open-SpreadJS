import type { Row, Node, AxisCell, AxisInstance } from './axis-types.ts';
import { selectRows } from './data.ts';
import { aggregate } from './axis-values.ts';

export function appendRowSummaries(
  node: Node,
  instance: Row[],
  start: number,
  depth: number,
  axis: Node,
  axisInstancesList: AxisInstance[],
  blockWidth: number,
  cells: AxisCell[],
  parameters: Row,
): void {
  for (const summary of node.children.filter(
    (child) => child.cell.type === 'Summary',
  )) {
    const row = start + Math.max(0, summary.row - node.row);
    const selected = selectRows(instance, summary.cell, parameters);
    const pair = summary.hParent === axis;
    // A Summary standing on the independent axis columns resolves per axis instance but
    // only the instance owning its own template column is laid out (TASK 48 probes
    // `v3-summary-spill`/`v4-summary-vertical-only` and the cross-tab scenario); the
    // others are reported by `getCells` with a zero row count.
    const ownIndex = Math.max(
      0,
      Math.min(
        axisInstancesList.length - 1,
        Math.floor((summary.col - axis.col) / blockWidth),
      ),
    );
    const inAxisBand =
      !axis.vParent && summary.col >= axis.col && axisInstancesList.length > 0;
    let items: AxisInstance[];
    if (pair || inAxisBand) {
      items = axisInstancesList.map((item) => ({
        ...item,
        col: pair ? item.col + (summary.col - axis.col) : summary.col,
        rows: selected.filter((data) =>
          Object.is(data[axis.field], item.value),
        ),
      }));
    } else items = [{ value: undefined, col: summary.col, rows: selected }];
    let laidOut = items;
    if (inAxisBand) laidOut = [pair ? items[0]! : items[ownIndex]!];
    const phantoms =
      laidOut.length === items.length
        ? undefined
        : items
            .filter((item) => !laidOut.includes(item))
            .map((item) => ({
              value: aggregate(
                item.rows,
                summary.field,
                summary.cell.aggregate,
              ),
              rowCount: 0,
              colCount: 1,
            }));
    for (const item of laidOut)
      cells.push({
        row,
        col: item.col,
        rowCount: 1,
        colCount: 1,
        colExtent: 1,
        extent: depth,
        value: aggregate(item.rows, summary.field, summary.cell.aggregate),
        source: summary.cell,
        from: [summary.row, summary.col],
        phantoms,
      });
  }
}
