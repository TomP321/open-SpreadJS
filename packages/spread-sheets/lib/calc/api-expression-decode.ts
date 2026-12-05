import { Expression } from './api-expression-types.ts';
import { engineOf } from './api-context.ts';
import { astToText, type AstNode } from './parser.ts';

function expressionToAst(expression: unknown): unknown {
  // Public expression children are open-ended records, including plain objects.
  // Read their fields without introducing validation or changing legacy coercions.
  const record = expression as Record<string, unknown>;
  if (record._node) return record._node;
  const type = Number(record.type);
  // Legacy expression arguments are array-shaped; retain their existing map semantics.
  const args = (record.arguments as unknown[] | undefined)?.map(
    expressionToAst,
  );
  switch (type) {
    case 2:
      return {
        kind: 'number',
        value: Number(record.value),
        raw: String(record.value),
      };
    case 3:
      return { kind: 'string', value: String(record.value) };
    case 4:
      return { kind: 'boolean', value: Boolean(record.value) };
    case 5:
      return { kind: 'error', value: String(record.value) };
    case 11:
      return { kind: 'missing' };
    case 8:
      return { kind: 'name', name: String(record.name), sheet: record.sheet };
    case 1: {
      const row = Number(record.row ?? 0),
        col = Number(record.column ?? 0),
        rowCount = Number(record.rowCount ?? 1),
        colCount = Number(record.columnCount ?? 1);
      return {
        kind: 'ref',
        sheet: record.sheet,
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
        const callee = expressionToAst(record.callee);
        return callee ? { kind: 'call', callee, args } : undefined;
      }
      return {
        kind: 'function',
        name: String(record.functionName ?? ''),
        args: args ?? [],
      };
    }
    case 9: {
      const operator = String(record.operator ?? '');
      const argument = record.argument
        ? expressionToAst(record.argument)
        : undefined;
      if (
        argument &&
        (operator === '-' || operator === '+' || operator === '@')
      )
        return { kind: 'unary', op: operator, operand: argument };
      if (argument && operator === '%')
        return { kind: 'percent', operand: argument };
      if (operator === ',') return { kind: 'union', parts: args ?? [] };
      const left = record.left ? expressionToAst(record.left) : undefined;
      const right = record.right ? expressionToAst(record.right) : undefined;
      if (!left || !right) return undefined;
      if (operator === ':') return { kind: 'range', start: left, end: right };
      if (operator === ' ') return { kind: 'intersect', left, right };
      return { kind: 'binary', op: operator, left, right };
    }
    case 10: {
      const inner = record.argument
        ? expressionToAst(record.argument)
        : undefined;
      return inner ? { kind: 'paren', inner } : undefined;
    }
    default:
      return undefined;
  }
}

/**
 * Converte un albero Expression in testo di formula senza il segno di uguale iniziale.
 * @param {boolean} [useR1C1] - Seleziona la sintassi dei riferimenti in uscita.
 * @remarks baseRow e baseColumn sono attualmente ignorati. I record arbitrari dei nodi sono
 * decodificati solo parzialmente; usa preferibilmente gli alberi prodotti da formulaToExpression.
 */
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
  // The open-ended public payload is decoded above; cached _node values pass through unchanged.
  return ast ? astToText(ast as AstNode, { r1c1: useR1C1 }) : '';
}
