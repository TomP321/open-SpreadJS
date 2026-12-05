import type { AstNode } from './parser.ts';

export const NAME_MARKERS = new Set<string>();

export function hasNameNodes(node: AstNode): boolean {
  switch (node.kind) {
    case 'name':
      return true;
    case 'binary':
      return hasNameNodes(node.left) || hasNameNodes(node.right);
    case 'unary':
    case 'percent':
      return hasNameNodes(node.operand);
    case 'paren':
      return hasNameNodes(node.inner);
    case 'range':
      return hasNameNodes(node.start) || hasNameNodes(node.end);
    case 'union':
      return node.parts.some(hasNameNodes);
    case 'intersect':
      return hasNameNodes(node.left) || hasNameNodes(node.right);
    case 'function':
      return node.args.some(hasNameNodes);
    case 'array':
      return node.rows.some((row) => row.some(hasNameNodes));
    case 'spill':
      return hasNameNodes(node.ref);
    case 'call':
      return hasNameNodes(node.callee) || node.args.some(hasNameNodes);
    default:
      return false;
  }
}

export function columnNumber(letters: string): number {
  let col = 0;
  for (const ch of letters.toUpperCase())
    col = col * 26 + ch.charCodeAt(0) - 64;
  return col - 1;
}
