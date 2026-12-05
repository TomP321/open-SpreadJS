import type {
  Row,
  Node,
  AxisCell,
  AxisInstance,
  AxisLayout,
} from './axis-types.ts';
import { selectRows } from './data.ts';
import { groups, aggregate } from './axis-values.ts';
import { appendRowSummaries } from './axis-row-summaries.ts';
import { appendPairedCells } from './axis-paired-cells.ts';

export function rowTreeLayout(
  nodes: Node[],
  axis: Node,
  secondary: Node | undefined,
  roots: Node[],
  rowNodes: Node[],
  axisChildren: Node[],
  axisRows: Row[],
  dataRows: Row[],
  parameters: Row,
  axisItems: (subset: Row[]) => Row[][],
): AxisLayout | undefined {
  const secondaryItems = (subset: Row[]): Row[][] =>
    secondary
      ? groups(selectRows(subset, secondary.cell, parameters), secondary.field)
      : [];
  const blockWidth = secondary
    ? 1 +
      (secondary.col - axis.col) +
      Math.max(
        0,
        ...axisItems(axisRows).map((rows) => secondaryItems(rows).length - 1),
      )
    : 1 +
      Math.max(
        0,
        ...nodes
          .filter((node) => node.hParent)
          .map((node) => node.col - axis.col),
      );
  const globalAxis: AxisInstance[] = axisItems(axisRows).map(
    (group, index) => ({
      value: group[0]![axis.field],
      rows: group,
      col: axis.col + index * blockWidth,
    }),
  );
  const axisInstances = (subset: Row[]): AxisInstance[] =>
    axisItems(selectRows(subset, axis.cell, parameters)).map(
      (group, index) => ({
        value: group[0]![axis.field],
        rows: group,
        col: axis.col + index * blockWidth,
      }),
    );
  const sInstances: AxisInstance[] = secondary
    ? globalAxis.flatMap((instance) =>
        secondaryItems(instance.rows).map((rows, index) => ({
          value: rows[0]![secondary.field],
          rows,
          col: instance.col + (secondary.col - axis.col) + index,
        })),
      )
    : [];
  const cells: AxisCell[] = [];
  if (!axis.vParent) {
    for (const instance of globalAxis)
      cells.push({
        row: axis.row,
        col: instance.col,
        rowCount: 1,
        colCount: 1,
        extent: 1,
        colExtent: blockWidth,
        value: instance.value,
        source: axis.cell,
        from: [axis.row, axis.col],
      });
    for (const item of sInstances)
      cells.push({
        row: axis.row,
        col: item.col,
        rowCount: 1,
        colCount: 1,
        extent: 1,
        colExtent: 1,
        value: item.value,
        source: secondary!.cell,
        from: [secondary!.row, secondary!.col],
      });
  }

  let cursor = 0;
  const subBandRows = new Map<Node, number>();
  function visit(node: Node, subset: Row[]): void {
    const selected = selectRows(subset, node.cell, parameters);
    const instances =
      node.cell.type === 'List'
        ? selected.map((row) => [row])
        : groups(selected, node.field);
    if (!instances.length) {
      cursor++;
      return;
    }
    for (const instance of instances) {
      const start = cursor;
      const below = node.children.filter(
        (child) =>
          !child.axis && child.cell.type !== 'Summary' && !child.hParent,
      );
      let end = start + 1;
      for (const child of below) {
        cursor = start + Math.max(0, child.row - node.row);
        visit(child, instance);
        end = Math.max(end, cursor);
      }
      const block = axis.vParent === node ? axisInstances(instance) : undefined;
      const depth = Math.max(
        end - start,
        1,
        ...node.children.map((child) => child.row - node.row + 1),
      );
      cursor = start + depth;
      cells.push({
        row: start,
        col: node.col,
        rowCount:
          end - start > 1 && below.some((child) => child.row === node.row)
            ? end - start
            : 1,
        colCount: 1,
        extent: depth,
        colExtent: 1,
        value: instance[0]![node.field],
        source: node.cell,
        from: [node.row, node.col],
      });
      if (block)
        for (const item of block) {
          cells.push({
            row: start + Math.max(0, axis.row - node.row),
            col: item.col,
            rowCount: 1,
            colCount: 1,
            extent: depth,
            colExtent: blockWidth,
            value: item.value,
            source: axis.cell,
            from: [axis.row, axis.col],
          });
          for (const child of axisChildren)
            selectRows(item.rows, child.cell, parameters).forEach(
              (record, index) =>
                cells.push({
                  row: start + Math.max(0, axis.row - node.row),
                  col: item.col + (child.col - axis.col) + index,
                  rowCount: 1,
                  colCount: 1,
                  extent: depth,
                  colExtent: 1,
                  value: record[child.field],
                  source: child.cell,
                  from: [child.row, child.col],
                }),
            );
        }
      appendRowSummaries(
        node,
        instance,
        start,
        depth,
        axis,
        block ?? globalAxis,
        blockWidth,
        cells,
        parameters,
      );
      appendPairedCells(
        node,
        instance,
        start,
        depth,
        axis,
        roots,
        block ?? globalAxis,
        sInstances,
        blockWidth,
        cells,
        parameters,
        subBandRows,
      );
    }
  }
  cursor = roots[0]!.row;
  visit(roots[0]!, dataRows);
  const freeSummaries = rowNodes.filter(
    (node) =>
      node.cell.type === 'Summary' && node.hParent === axis && !node.vParent,
  );
  if (freeSummaries.length) {
    // Free cross-tab summary rows (probes `v5-summary-horizontal-only`, `v6`, `v7`): they bind
    // no row group, expand once per axis instance aggregating the instance's whole column
    // group, and take the layout row at their own template offset from the group's start.
    if (axis.vParent || roots[0]!.children.length) return undefined;
    for (const summary of freeSummaries) {
      const row = roots[0]!.row + Math.max(0, summary.row - roots[0]!.row);
      for (const instance of globalAxis) {
        const selected = selectRows(instance.rows, summary.cell, parameters);
        cells.push({
          row,
          col: instance.col + (summary.col - axis.col),
          rowCount: 1,
          colCount: 1,
          colExtent: 1,
          extent: 1,
          value: aggregate(selected, summary.field, summary.cell.aggregate),
          source: summary.cell,
          from: [summary.row, summary.col],
        });
      }
    }
  }
  return {
    cells,
    // `cursor` is the row after the last block of the row tree: blocks reserve their full
    // depth even when their last rows hold no value (TASK 96 probe `v9-two-horizontal-groups`).
    height: Math.max(
      axis.row + 1,
      cursor,
      ...cells.map((cell) => cell.row + cell.rowCount),
    ),
    width: Math.max(
      axis.col + globalAxis.length * blockWidth,
      ...cells.map((cell) => cell.col + cell.colCount),
    ),
  };
}
