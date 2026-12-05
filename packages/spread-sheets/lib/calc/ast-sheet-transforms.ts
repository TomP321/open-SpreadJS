import type { AstNode } from './parser.ts';

// ---------------------------------------------------------------------------
// AST transforms for sheet lifecycle
// ---------------------------------------------------------------------------
export function renameSheetRefs(
  node: AstNode,
  oldName: string,
  newName: string,
): AstNode {
  const rename = (sheet: string | undefined) =>
    sheet && sheet.toLowerCase() === oldName.toLowerCase() ? newName : sheet;
  return mapAst(node, (current) => {
    if (current.kind === 'ref' || current.kind === 'name')
      return { ...current, sheet: rename(current.sheet) };
    return current;
  });
}

export function invalidateSheetRefs(node: AstNode, sheetName: string): AstNode {
  return mapAst(node, (current) => {
    if (
      current.kind === 'ref' &&
      current.sheet &&
      current.sheet.toLowerCase() === sheetName.toLowerCase()
    )
      return { kind: 'error', value: '#REF!' };
    return current;
  });
}

function mapAst(node: AstNode, map: (node: AstNode) => AstNode): AstNode {
  const visit = (current: AstNode): AstNode => {
    switch (current.kind) {
      case 'range':
        return {
          ...current,
          start: visit(current.start),
          end: visit(current.end),
        };
      case 'union':
        return { ...current, parts: current.parts.map(visit) };
      case 'intersect':
        return {
          ...current,
          left: visit(current.left),
          right: visit(current.right),
        };
      case 'binary':
        return {
          ...current,
          left: visit(current.left),
          right: visit(current.right),
        };
      case 'unary':
        return { ...current, operand: visit(current.operand) };
      case 'percent':
        return { ...current, operand: visit(current.operand) };
      case 'paren':
        return { ...current, inner: visit(current.inner) };
      case 'function':
        return { ...current, args: current.args.map(visit) };
      case 'spill':
        return { ...current, ref: visit(current.ref) };
      case 'call':
        return {
          ...current,
          callee: visit(current.callee),
          args: current.args.map(visit),
        };
      case 'array':
        return current;
      default:
        return map(current);
    }
  };
  return visit(node);
}
