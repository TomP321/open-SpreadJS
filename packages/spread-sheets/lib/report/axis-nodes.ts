import type { Entry, Node } from './axis-types.ts';
import { cellAddress } from './address.ts';

export function axisNodes(
  entries: Entry[],
): { nodes: Node[]; axis: Node } | undefined {
  const nodes: Node[] = [];
  const byAddress = new Map<string, Node>();
  let table: string | undefined;
  for (const [row, col, cell] of [...entries].sort(
    (a, b) => a[0] - b[0] || a[1] - b[1],
  )) {
    const binding = cell.binding?.match(/^([^\[]+)\[([^\]]+)\]$/);
    if (
      !binding ||
      (table && table !== binding[1]) ||
      !['Group', 'List', 'Summary'].includes(cell.type) ||
      (cell.spillDirection &&
        !['Vertical', 'Horizontal'].includes(cell.spillDirection))
    )
      return undefined;
    table = binding[1];
    const node: Node = {
      row,
      col,
      cell,
      field: binding[2]!,
      axis:
        cell.spillDirection === 'Horizontal' &&
        cell.type !== 'Summary' &&
        !cell.context?.horizontal,
      children: [],
    };
    nodes.push(node);
    byAddress.set(cellAddress(row, col), node);
  }
  if (nodes.filter((node) => node.axis).length !== 1) return undefined;
  const axis = nodes.find((node) => node.axis)!;
  if (
    (axis.cell.type !== 'Group' && axis.cell.type !== 'List') ||
    axis.cell.context?.horizontal
  )
    return undefined;

  const previousAt = (node: Node): Node | undefined =>
    nodes
      .filter(
        (item) =>
          item !== node &&
          item.cell.type !== 'Summary' &&
          (item.row < node.row ||
            (item.row === node.row && item.col < node.col)),
      )
      .pop();
  for (const node of nodes) {
    const vertical = node.cell.context?.vertical;
    if (vertical === undefined) {
      const nearest = previousAt(node);
      // A Summary whose default vertical parent would be the horizontal axis cell has none
      // (TASK 48 probe `v7-summary-no-context`: it does not fall back to the row group above).
      node.vParent =
        nearest && nearest.axis && node.cell.type === 'Summary'
          ? undefined
          : nearest;
    } else if (vertical !== 'None') {
      const parent = byAddress.get(vertical.toUpperCase());
      if (!parent) {
        // TASK 96 probe `d5-group-both-axes` (`vertical: 'D1'` names no template cell): the
        // trial falls back to the default nearest data cell above such a context.
        const nearest = previousAt(node);
        node.vParent =
          nearest && nearest.axis && node.cell.type === 'Summary'
            ? undefined
            : nearest;
      } else if (
        parent === node ||
        parent.cell.type === 'Summary' ||
        parent.row > node.row
      )
        return undefined;
      else node.vParent = parent;
    }
    const horizontal = node.cell.context?.horizontal;
    if (horizontal !== undefined && horizontal !== 'None') {
      const target = byAddress.get(horizontal.toUpperCase());
      // The horizontal context must name a horizontally spilling data cell (TASK 96 probe
      // `v9-two-horizontal-groups` also allows the second, chained horizontal group).
      if (
        !target ||
        target === node ||
        target.cell.type === 'Summary' ||
        target.cell.spillDirection !== 'Horizontal'
      )
        return undefined;
      node.hParent = target;
    } else if (
      horizontal === undefined &&
      node.cell.type === 'Summary' &&
      node.vParent === undefined
    ) {
      // A context-free Summary in a cross-tab template defaults to the axis group (probe
      // `v7-summary-no-context`): it expands once per axis instance as a free summary row.
      node.hParent = axis;
    }
  }
  return { nodes, axis };
}
