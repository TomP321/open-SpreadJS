import type {
  Row,
  Node,
  AxisCell,
  AxisInstance,
  AxisLayout,
} from './axis-types.ts';
import { selectRows } from './data.ts';
import { groups, aggregate } from './axis-values.ts';

export function horizontalLayout(
  axis: Node,
  axisRows: Row[],
  pureSpan: number,
  parameters: Row,
): AxisLayout {
  const instances: AxisInstance[] = groups(axisRows, axis.field).map(
    (group, index) => ({
      value: group[0]![axis.field],
      rows: group,
      col: axis.col + index * pureSpan,
    }),
  );
  const cells: AxisCell[] = instances.map((instance) => ({
    row: axis.row,
    col: instance.col,
    rowCount: 1,
    colCount: 1,
    extent: 1,
    colExtent: pureSpan,
    value: instance.value,
    source: axis.cell,
    from: [axis.row, axis.col],
  }));
  function visitBlock(
    node: Node,
    subset: Row[],
    from: number,
    instanceCol: number,
  ): number {
    const selected = selectRows(subset, node.cell, parameters);
    const own =
      node.cell.type === 'List'
        ? selected.map((row) => [row])
        : groups(selected, node.field);
    if (!own.length) return from + 1;
    const children = node.children.filter(
      (child) => !child.axis && child.cell.type !== 'Summary',
    );
    let cursor = from;
    for (const instance of own) {
      const start = cursor;
      let end = start + 1;
      for (const child of children) {
        cursor = start + Math.max(0, child.row - node.row);
        end = Math.max(end, visitBlock(child, instance, cursor, instanceCol));
      }
      cursor = end;
      cells.push({
        row: start,
        col: instanceCol + (node.col - axis.col),
        rowCount: children.some((child) => child.row === node.row)
          ? end - start
          : 1,
        colCount: 1,
        extent: end - start,
        colExtent: 1,
        value: instance[0]![node.field],
        source: node.cell,
        from: [node.row, node.col],
      });
      for (const summary of node.children.filter(
        (child) => child.cell.type === 'Summary',
      )) {
        const chosen = selectRows(instance, summary.cell, parameters);
        cells.push({
          row: start + Math.max(0, summary.row - node.row),
          col: instanceCol + (summary.col - axis.col),
          rowCount: 1,
          colCount: 1,
          extent: end - start,
          colExtent: 1,
          value: aggregate(chosen, summary.field, summary.cell.aggregate),
          source: summary.cell,
          from: [summary.row, summary.col],
        });
      }
    }
    return cursor;
  }
  const topChildren = axis.children
    .slice()
    .sort((a, b) => a.row - b.row || a.col - b.col);
  for (const instance of instances)
    for (const child of topChildren)
      visitBlock(
        child,
        instance.rows,
        axis.row + Math.max(0, child.row - axis.row),
        instance.col,
      );
  return {
    cells,
    height: Math.max(
      axis.row + 1,
      ...cells.map((cell) => cell.row + cell.rowCount),
    ),
    width: axis.col + instances.length * pureSpan,
  };
}
