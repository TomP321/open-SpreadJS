import { Expression } from './api-expression-types.ts';
import { engineOf } from './api-context.ts';
import { astToText } from './parser.ts';

function expressionToAst(expression: Expression): unknown {
  // `Expression` carries a `[key: string]: unknown` index signature, so the
  // duck-typed reads below need no assertion.
  const record: Record<string, unknown> = expression;
  if (record._node) return record._node;
  const type = Number(record.type);
  const args = (record.arguments as Expression[] | undefined)?.map(expressionToAst);
  switch (type) {
    case 2:
      return { kind: 'number', value: Number(record.value), raw: String(record.value) };
    case 3:
      return { kind: 'string', value: String(record.value) };
    case 4:
      return { kind: 'boolean', value: Boolean(record.value) };
    case 5:
      return { kind: 'error', value: String(record.value) };
    case 11:
      return { kind: 'missing' };
    case 8:
      return { kind: 'name', name: String(record.name), sheet: record.sheet as string | undefined };
    case 1: {
      const row = Number(record.row ?? 0),
        col = Number(record.column ?? 0),
        rowCount = Number(record.rowCount ?? 1),
        colCount = Number(record.columnCount ?? 1);
      return {
        kind: 'ref',
        sheet: record.sheet as string | undefined,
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
      };
    }
    case 7: {
      if (record.callee) {
        const callee = expressionToAst(record.callee as Expression);
        return callee ? { kind: 'call', callee, args } : undefined;
      }
      return { kind: 'function', name: String(record.functionName ?? ''), args: args ?? [] };
    }
    case 9: {
      const operator = String(record.operator ?? '');
      const argument = record.argument ? expressionToAst(record.argument as Expression) : undefined;
      if (argument && (operator === '-' || operator === '+' || operator === '@'))
        return { kind: 'unary', op: operator, operand: argument };
      if (argument && operator === '%') return { kind: 'percent', operand: argument };
      if (operator === ',') return { kind: 'union', parts: args ?? [] };
      const left = record.left ? expressionToAst(record.left as Expression) : undefined;
      const right = record.right ? expressionToAst(record.right as Expression) : undefined;
      if (!left || !right) return undefined;
      if (operator === ':') return { kind: 'range', start: left, end: right };
      if (operator === ' ') return { kind: 'intersect', left, right };
      return { kind: 'binary', op: operator, left, right };
    }
    case 10: {
      const inner = record.argument ? expressionToAst(record.argument as Expression) : undefined;
      return inner ? { kind: 'paren', inner } : undefined;
    }
    default:
      return undefined;
  }
}

/** Renders an Expression tree back to formula text. */
export function expressionToFormula(
  context: object,
  expression: Expression,
  baseRow = 0,
  baseColumn = 0,
  useR1C1 = false,
): string {
  void baseRow;
  void baseColumn;
  const engine = engineOf(context);
  if (engine) return engine.expressionToText(expression, useR1C1);
  const ast = expressionToAst(expression);
  return ast ? astToText(ast as never, { r1c1: useR1C1 }) : '';
}
