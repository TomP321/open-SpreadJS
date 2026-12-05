import type { AstNode } from './ast.ts';

/** Rewrites relative references; used by copy/fill and name evaluation. */
export function translateRefs(
  node: AstNode,
  rows: number,
  columns: number,
): AstNode {
  switch (node.kind) {
    case 'ref': {
      if (node.wholeRow) {
        const delta = node.r1Rel ? rows : 0;
        return {
          ...node,
          r1: node.r1 + delta,
          r2: node.r2 + (node.r2Rel ? rows : 0),
        };
      }
      if (node.wholeCol) {
        const delta = node.c1Rel ? columns : 0;
        return {
          ...node,
          c1: node.c1 + delta,
          c2: node.c2 + (node.c2Rel ? columns : 0),
        };
      }
      const shifted = {
        ...node,
        r1: node.r1Rel ? node.r1 + rows : node.r1,
        r2: node.r2Rel ? node.r2 + rows : node.r2,
        c1: node.c1Rel ? node.c1 + columns : node.c1,
        c2: node.c2Rel ? node.c2 + columns : node.c2,
      };
      if (
        !node.r1c1 &&
        (shifted.r1 < 0 || shifted.r2 < 0 || shifted.c1 < 0 || shifted.c2 < 0)
      )
        return { kind: 'error', value: '#REF!' };
      return shifted;
    }
    case 'range': {
      const start = translateRefs(node.start, rows, columns);
      const end = translateRefs(node.end, rows, columns);
      // TASK 136 (battery key copyTo-ref-off): a reference shifted off the sheet becomes a #REF!
      // error node (the official stores `#REF!*2` as the formula text and evaluates to #REF!).
      if (start.kind === 'error' || end.kind === 'error')
        return { kind: 'error', value: '#REF!' };
      return { ...node, start, end };
    }
    case 'union':
      return {
        ...node,
        parts: node.parts.map((part) => translateRefs(part, rows, columns)),
      };
    case 'intersect':
      return {
        ...node,
        left: translateRefs(node.left, rows, columns),
        right: translateRefs(node.right, rows, columns),
      };
    case 'binary':
      return {
        ...node,
        left: translateRefs(node.left, rows, columns),
        right: translateRefs(node.right, rows, columns),
      };
    case 'unary':
      return { ...node, operand: translateRefs(node.operand, rows, columns) };
    case 'percent':
      return { ...node, operand: translateRefs(node.operand, rows, columns) };
    case 'paren':
      return { ...node, inner: translateRefs(node.inner, rows, columns) };
    case 'function':
      return {
        ...node,
        args: node.args.map((arg) => translateRefs(arg, rows, columns)),
      };
    case 'array':
      return node;
    case 'spill':
      return { ...node, ref: translateRefs(node.ref, rows, columns) };
    case 'call':
      return {
        ...node,
        callee: translateRefs(node.callee, rows, columns),
        args: node.args.map((arg) => translateRefs(arg, rows, columns)),
      };
    default:
      return node;
  }
}
