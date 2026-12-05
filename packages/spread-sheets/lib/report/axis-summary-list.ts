import type { Row, Node, AxisCell, AxisLayout } from './axis-types.ts';
import { selectRows } from './data.ts';
import { groups, aggregate } from './axis-values.ts';

export function summaryListLayout(
  axis: Node,
  roots: Node[],
  rowNodes: Node[],
  dataRows: Row[],
  parameters: Row,
  axisItems: (subset: Row[]) => Row[][],
): AxisLayout {
  const regions = groups(
    selectRows(dataRows, roots[0]!.cell, parameters),
    roots[0]!.field,
  );
  const instances = axisItems(dataRows);
  const summary = rowNodes.find((node) => node.cell.type === 'Summary')!;
  const cells: AxisCell[] = regions.map((regionRows, index) => ({
    row: index,
    col: roots[0]!.col,
    rowCount: 1,
    colCount: 1,
    extent: 1,
    colExtent: 1,
    value: regionRows[0]![roots[0]!.field],
    source: roots[0]!.cell,
    from: [roots[0]!.row, roots[0]!.col],
  }));
  instances.forEach((rows, index) =>
    cells.push({
      row: regions.length,
      col: axis.col + index,
      rowCount: 1,
      colCount: 1,
      extent: 1,
      colExtent: 1,
      value: rows[0]![axis.field],
      source: axis.cell,
      from: [axis.row, axis.col],
    }),
  );
  cells.push({
    row: regions.length,
    col: axis.col + instances.length,
    rowCount: 1,
    colCount: 1,
    extent: 1,
    colExtent: 1,
    value: aggregate(
      selectRows(dataRows, summary.cell, parameters),
      summary.field,
      summary.cell.aggregate,
    ),
    source: summary.cell,
    from: [summary.row, summary.col],
  });
  return {
    cells,
    height: regions.length + 1,
    width: axis.col + instances.length + 1,
  };
}
