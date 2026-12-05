import type { AstNode } from './ast.ts';

/**
 * Adjusts references for a structural row/column change on `sheetName`.
 * Inserted rows shift; deleted rows produce #REF! error nodes.
 */
export function adjustRefsForStructure(
  node: AstNode,
  axis: 'row' | 'col',
  index: number,
  amount: number,
  remove: boolean,
  sheetName: string,
  formulaOnChangedSheet = true,
  cross?: [number, number],
): AstNode {
  const adjust = (start: number, end: number): [number, number] | undefined => {
    const before = remove ? index : index;
    if (remove) {
      const removeEnd = index + amount;
      if (end < before) return [start, end];
      if (start >= removeEnd) return [start - amount, end - amount];
      const newStart = start < before ? start : before;
      const newEnd = end >= removeEnd ? end - amount : before - 1;
      if (newEnd < newStart) return undefined;
      return [newStart, newEnd];
    }
    if (end < before) return [start, end];
    if (start >= before) return [start + amount, end + amount];
    return [start, end + amount];
  };
  const visit = (current: AstNode): AstNode => {
    if (current.kind === 'ref') {
      if (!current.sheet && !formulaOnChangedSheet) return current;
      if (
        current.sheet &&
        current.sheet.toLowerCase() !== sheetName.toLowerCase()
      )
        return current;
      // Band-restricted shifts only move cells inside the cross range, so only
      // references that intersect it may adjust (trial Table-row semantics).
      if (
        cross &&
        (axis === 'row'
          ? current.c2 < cross[0] || current.c1 > cross[1]
          : current.r2 < cross[0] || current.r1 > cross[1])
      )
        return current;
      const rows = axis === 'row' ? adjust(current.r1, current.r2) : undefined;
      const cols = axis === 'col' ? adjust(current.c1, current.c2) : undefined;
      if (axis === 'row' && !rows) return { kind: 'error', value: '#REF!' };
      if (axis === 'col' && !cols) return { kind: 'error', value: '#REF!' };
      return {
        ...current,
        r1: rows ? rows[0] : current.r1,
        r2: rows ? rows[1] : current.r2,
        c1: cols ? cols[0] : current.c1,
        c2: cols ? cols[1] : current.c2,
        wholeRow: current.wholeRow,
        wholeCol: current.wholeCol,
      };
    }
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
      default:
        return current;
    }
  };
  return visit(node);
}
