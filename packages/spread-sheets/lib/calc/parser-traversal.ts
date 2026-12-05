import type { AstNode, RefNode } from './ast.ts';

/** Returns every static reference appearing in the tree. */
export function collectRefs(node: AstNode, out: RefNode[] = []): RefNode[] {
  switch (node.kind) {
    case 'ref':
      out.push(node);
      break;
    case 'range':
      collectRefs(node.start, out);
      collectRefs(node.end, out);
      break;
    case 'union':
      for (const part of node.parts) collectRefs(part, out);
      break;
    case 'intersect':
      collectRefs(node.left, out);
      collectRefs(node.right, out);
      break;
    case 'binary':
      collectRefs(node.left, out);
      collectRefs(node.right, out);
      break;
    case 'unary':
    case 'percent':
      collectRefs(node.operand, out);
      break;
    case 'paren':
      collectRefs(node.inner, out);
      break;
    case 'function':
      for (const arg of node.args) collectRefs(arg, out);
      break;
    case 'array':
      for (const row of node.rows)
        for (const value of row) collectRefs(value, out);
      break;
    case 'spill':
      collectRefs(node.ref, out);
      break;
    case 'call':
      collectRefs(node.callee, out);
      for (const arg of node.args) collectRefs(arg, out);
      break;
    default:
      break;
  }
  return out;
}

/** Returns true when the tree contains one of the given function names. */
export function containsFunction(node: AstNode, names: Set<string>): boolean {
  switch (node.kind) {
    case 'function':
      if (names.has(node.name)) return true;
      return node.args.some((arg) => containsFunction(arg, names));
    case 'binary':
      return (
        containsFunction(node.left, names) ||
        containsFunction(node.right, names)
      );
    case 'unary':
    case 'percent':
      return containsFunction(node.operand, names);
    case 'paren':
      return containsFunction(node.inner, names);
    case 'range':
      return (
        containsFunction(node.start, names) || containsFunction(node.end, names)
      );
    case 'union':
      return node.parts.some((part) => containsFunction(part, names));
    case 'intersect':
      return (
        containsFunction(node.left, names) ||
        containsFunction(node.right, names)
      );
    case 'array':
      return node.rows.some((row) =>
        row.some((value) => containsFunction(value, names)),
      );
    case 'spill':
      return containsFunction(node.ref, names);
    case 'call':
      return (
        containsFunction(node.callee, names) ||
        node.args.some((arg) => containsFunction(arg, names))
      );
    default:
      return false;
  }
}
