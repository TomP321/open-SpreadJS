import type { Entry, Row, Node, AxisLayout } from './axis-types.ts';
import { selectRows } from './data.ts';
import { groups } from './axis-values.ts';
import { axisNodes } from './axis-nodes.ts';
import { horizontalLayout } from './axis-horizontal.ts';
import { summaryListLayout } from './axis-summary-list.ts';
import { rowTreeLayout } from './axis-row-tree.ts';
export type { AxisCell, AxisLayout } from './axis-types.ts';

/**
 * Cross-axis (cross-tab) expansion: the template mixes the two axes — a group spills
 * horizontally while another group stacks instances downwards, and cells select a parent on
 * each axis. Each row-group instance reserves every template row below it, and each column
 * group instance reserves the template columns up to its widest column child.
 *
 * When the horizontal group is nested in the row group (`context.vertical` given or defaulted
 * to it) its instances repeat inside every row block and a cell carrying both contexts
 * repeats per pair, aggregating the data rows shared by the two parents. When it is
 * independent of the row group (`context.vertical: 'None'`) it expands once, across the row
 * of the first block, and a cell with both contexts appears once per row instance in that
 * first column block, aggregating the rows shared with the horizontal group's first instance.
 *
 * Returns undefined for templates outside this shape so the caller can fall back.
 */
export function expandAxes(
  entries: Entry[],
  dataRows: Row[],
  parameters: Row = {},
): AxisLayout | undefined {
  const parsed = axisNodes(entries);
  if (!parsed) return undefined;
  const { nodes, axis } = parsed;
  const rowNodes = nodes.filter((node) => !node.axis);
  const axisItems = (subset: Row[]): Row[][] =>
    axis.cell.type === 'List'
      ? selectRows(subset, axis.cell, parameters).map((row) => [row])
      : groups(subset, axis.field);
  // A second independent horizontal group chained to the axis (TASK 96 probe
  // `v9-two-horizontal-groups`): it expands per axis instance inside the instance's block.
  const chained = rowNodes.filter(
    (node) =>
      node.hParent === axis &&
      !node.vParent &&
      node.cell.type !== 'Summary' &&
      node.cell.spillDirection === 'Horizontal',
  );
  if (chained.length > 1) return undefined;
  const secondary = chained[0];
  if (
    nodes.some(
      (node) =>
        node.hParent && node.hParent !== axis && node.hParent !== secondary,
    )
  )
    return undefined;
  for (const node of nodes) if (node.vParent) node.vParent.children.push(node);
  const roots = rowNodes.filter(
    (node) =>
      !node.vParent &&
      !(node.cell.type === 'Summary' && node.hParent) &&
      !(node.hParent && node.cell.spillDirection === 'Horizontal'),
  );
  const chainToAxis = (node: Node): boolean => {
    for (let parent = node.vParent; parent; parent = parent.vParent)
      if (parent === axis) return true;
    return false;
  };
  const axisRows = selectRows(dataRows, axis.cell, parameters);
  // Pure horizontal root (TASK 48 probes `hc-horizontal-only/recursive`, `xt-group-h`): the
  // horizontal group is the root and vertical trees hang below its instance columns; every
  // instance owns a block `1 + max(child.col - axis.col)` columns wide.
  const pureSpan =
    1 + Math.max(0, ...rowNodes.map((node) => node.col - axis.col));
  const pureHorizontal =
    roots.length === 0 &&
    !axis.vParent &&
    !axis.hParent &&
    rowNodes.length > 0 &&
    rowNodes.every(
      (node) =>
        chainToAxis(node) && node.row > axis.row && node.col >= axis.col,
    );
  if (pureHorizontal)
    return horizontalLayout(axis, axisRows, pureSpan, parameters);
  // A `List` hanging directly under the axis `List` (TASK 96 probe `xt-list`) is concatenated
  // right behind every axis instance column.
  const axisChildren = rowNodes.filter(
    (node) =>
      node.cell.type === 'List' &&
      node.vParent === axis &&
      node.hParent === axis,
  );
  for (const node of nodes) {
    if (node.vParent === axis && !axisChildren.includes(node)) return undefined;
    if (node === axis) continue;
    // Row-tree cells stand left of the axis; axis-bound cells (and any Summary, which the
    // trial resolves per axis column - probes `v4`/`d4`) stand on the axis columns. A root
    // standing in the axis column above the axis row is allowed (TASK 96 `xt-summary-h-list`).
    if (
      node.hParent || node.cell.type === 'Summary'
        ? node.col < axis.col
        : node.col >= axis.col &&
          !(node.row < axis.row && node.col === axis.col)
    )
      return undefined;
  }
  if (
    roots.length !== 1 ||
    roots[0]!.cell.type === 'Summary' ||
    nodes.some(
      (node) => node.cell.type === 'Summary' && node.children.length,
    ) ||
    rowNodes.some(
      (node) =>
        node.hParent &&
        node.cell.type !== 'Summary' &&
        !axisChildren.includes(node) &&
        !chained.includes(node) &&
        (!node.vParent || node.vParent === axis),
    ) ||
    nodes.some((node) => node.axis && node.hParent)
  )
    return undefined;
  if (axis.vParent && axis.vParent !== roots[0]) return undefined;
  if (
    axis.cell.type === 'List' &&
    axis.vParent === roots[0] &&
    axisChildren.length === 0 &&
    rowNodes.filter(
      (node) =>
        node.cell.type === 'Summary' && node.hParent === axis && !node.vParent,
    ).length === 1 &&
    rowNodes.every(
      (node) =>
        node === axis ||
        node === roots[0] ||
        (node.cell.type === 'Summary' &&
          node.hParent === axis &&
          !node.vParent),
    )
  ) {
    // TASK 96 probe `xt-summary-h-list`: with a free Summary on the axis row, the horizontal
    // `List` axis is not repeated inside the row blocks; its records concatenate on the axis
    // row below all blocks and the Summary closes that row, aggregating the whole axis.
    return summaryListLayout(
      axis,
      roots,
      rowNodes,
      dataRows,
      parameters,
      axisItems,
    );
  }
  return rowTreeLayout(
    nodes,
    axis,
    secondary,
    roots,
    rowNodes,
    axisChildren,
    axisRows,
    dataRows,
    parameters,
    axisItems,
  );
}
