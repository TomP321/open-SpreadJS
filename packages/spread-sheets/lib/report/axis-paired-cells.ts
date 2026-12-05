import type { Row, Node, AxisCell, AxisInstance } from './axis-types.ts';
import { selectRows } from './data.ts';
import { pairValues } from './axis-values.ts';

export function appendPairedCells(
  node: Node,
  instance: Row[],
  start: number,
  depth: number,
  axis: Node,
  roots: Node[],
  axisListForBlock: AxisInstance[],
  sInstances: AxisInstance[],
  blockWidth: number,
  cells: AxisCell[],
  parameters: Row,
  subBandRows: Map<Node, number>,
): void {
  // A `List`/`Group` bound to the axis (TASK 96 probes `d4-list-both-axes`,
  // `v10-groups-different-tables`): paired per (row instance, axis instance); on the
  // independent axis only the instance owning its template column is laid out, on a
  // nested axis every instance column of the block is.
  for (const pairNode of node.children.filter(
    (child) => child.hParent && child.cell.type !== 'Summary',
  )) {
    const hp = pairNode.hParent!;
    const row = start + Math.max(0, pairNode.row - node.row);
    const selected = selectRows(instance, pairNode.cell, parameters);
    // A second axis-bound cell under a pair Group (TASK 96 probe `d5-group-both-axes`):
    // its records interleave as one row per row-instance band across all axis columns,
    // packed right below the blocks, and the pair Group drawn after it wins its own cell.
    for (const sub of pairNode.children.filter(
      (child) => !child.axis && child.cell.type !== 'Summary' && child.hParent,
    )) {
      const bandRow =
        subBandRows.get(sub) ?? roots[0]!.row + (sub.row - roots[0]!.row);
      subBandRows.set(sub, bandRow + 1);
      for (const item of axisListForBlock)
        selectRows(instance, sub.cell, parameters)
          .filter((data) => Object.is(data[axis.field], item.value))
          .forEach((record, index) =>
            cells.push({
              row: bandRow + index,
              col: item.col + (sub.col - axis.col),
              rowCount: 1,
              colCount: 1,
              colExtent: 1,
              extent: 1,
              value: record[sub.field],
              source: sub.cell,
              from: [sub.row, sub.col],
            }),
          );
    }
    const axisList = hp === axis ? axisListForBlock : sInstances;
    if (!axisList.length) continue;
    const ownIndex = Math.max(
      0,
      Math.min(
        axisList.length - 1,
        hp === axis
          ? Math.floor((pairNode.col - axis.col) / blockWidth)
          : axisList.findIndex((item) => item.col === pairNode.col),
      ),
    );
    const inAxisBand = !axis.vParent && pairNode.col >= axis.col;
    const items = axisList.map((item) => ({
      ...item,
      col: inAxisBand ? pairNode.col : item.col + (pairNode.col - hp.col),
      rows: selected.filter((data) => Object.is(data[hp.field], item.value)),
    }));
    const laidOut = inAxisBand ? [items[ownIndex]!] : items;
    const phantomValues = pairValues(
      pairNode,
      laidOut.length === items.length
        ? []
        : items
            .filter((item) => !laidOut.includes(item))
            .flatMap((item) => item.rows),
    );
    for (const item of laidOut)
      pairValues(pairNode, item.rows).forEach((value, index) =>
        cells.push({
          row: row + index,
          col: item.col,
          rowCount: 1,
          colCount: 1,
          colExtent: 1,
          extent: depth,
          value,
          source: pairNode.cell,
          from: [pairNode.row, pairNode.col],
          phantoms:
            index === 0 && phantomValues.length
              ? phantomValues.map((value) => ({
                  value,
                  rowCount: 0,
                  colCount: 1,
                }))
              : undefined,
        }),
      );
  }
}
