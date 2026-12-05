import type { AstNode } from './parser.ts';

export function fromExpression(expression: unknown): AstNode | undefined {
  // Accept structural public expressions without requiring the Expression class.
  const expr = expression as Record<string, unknown> | undefined;
  if (!expr || typeof expr.type !== 'number') return undefined;
  switch (expr.type) {
    case 2:
      return {
        kind: 'number',
        value: Number(expr.value),
        raw: String(expr.value),
      };
    case 3:
      return { kind: 'string', value: String(expr.value) };
    case 4:
      return { kind: 'boolean', value: Boolean(expr.value) };
    case 5:
      return { kind: 'error', value: String(expr.value) };
    case 8:
      // The optional sheet qualifier is passed through without coercion.
      return {
        kind: 'name',
        name: String(expr.name),
        sheet: expr.sheet as string | undefined,
      };
    case 1: {
      // A retained engine node already carries the full reference metadata.
      if (expr._node) return expr._node as AstNode;
      const row = Number(expr.row ?? 0);
      const col = Number(expr.column ?? 0);
      const rowCount = Number(expr.rowCount ?? 1);
      const colCount = Number(expr.columnCount ?? 1);
      return {
        kind: 'ref',
        // The reference qualifier is deliberately passed through unchanged.
        sheet: expr.sheet as string | undefined,
        r1: row,
        c1: col,
        r2: row + rowCount - 1,
        c2: col + colCount - 1,
        r1Rel: false,
        c1Rel: false,
        r2Rel: false,
        c2Rel: false,
        r1Abs: true,
        c1Abs: true,
        r2Abs: true,
        c2Abs: true,
        wholeRow: Boolean(expr.wholeRow),
        wholeCol: Boolean(expr.wholeCol),
      };
    }
    case 7: {
      // Argument lists use the legacy array-shaped expression payload.
      const args =
        (expr.arguments as unknown[] | undefined)
          ?.map(fromExpression)
          .filter((item): item is AstNode => Boolean(item)) ?? [];
      if (expr.callee) {
        const callee = fromExpression(expr.callee);
        if (!callee) return undefined;
        return { kind: 'call', callee, args };
      }
      return { kind: 'function', name: String(expr.functionName ?? ''), args };
    }
    case 9: {
      const operator = String(expr.operator ?? '');
      const argument = expr.argument
        ? fromExpression(expr.argument)
        : undefined;
      if (
        argument &&
        (operator === '-' || operator === '+' || operator === '@')
      )
        return { kind: 'unary', op: operator, operand: argument };
      if (argument && operator === '%')
        return { kind: 'percent', operand: argument };
      if (operator === ',') {
        // Union parts use the same array-shaped expression payload as function arguments.
        const parts =
          (expr.arguments as unknown[] | undefined)
            ?.map(fromExpression)
            .filter((item): item is AstNode => Boolean(item)) ?? [];
        return parts.length ? { kind: 'union', parts } : undefined;
      }
      const left = expr.left ? fromExpression(expr.left) : undefined;
      const right = expr.right ? fromExpression(expr.right) : undefined;
      if (!left || !right) return undefined;
      if (operator === ':') return { kind: 'range', start: left, end: right };
      if (operator === ' ') return { kind: 'intersect', left, right };
      return { kind: 'binary', op: operator, left, right };
    }
    case 10: {
      const inner = expr.argument ? fromExpression(expr.argument) : undefined;
      return inner ? { kind: 'paren', inner } : undefined;
    }
    case 11:
      return { kind: 'missing' };
    default:
      return undefined;
  }
}
