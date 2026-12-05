import type { AstNode } from './parser.ts';
import type { PublicExpression } from './ast-public-expression.ts';
import { CalcError } from './values.ts';

export function toExpression(node: AstNode): PublicExpression {
  switch (node.kind) {
    case 'number':
      return { type: 2, value: node.value };
    case 'string':
      return { type: 3, value: node.value };
    case 'boolean':
      return { type: 4, value: node.value };
    case 'error':
      return { type: 5, value: node.value };
    case 'missing':
      return { type: 11 };
    case 'name':
      return { type: 8, name: node.name, sheet: node.sheet };
    case 'ref':
      return {
        type: 1,
        row: node.r1,
        column: node.c1,
        rowCount: node.r2 - node.r1 + 1,
        columnCount: node.c2 - node.c1 + 1,
        sheet: node.sheet,
        wholeRow: node.wholeRow,
        wholeCol: node.wholeCol,
        _node: node,
      };
    case 'range':
      return {
        type: 9,
        operator: ':',
        left: toExpression(node.start),
        right: toExpression(node.end),
      };
    case 'union':
      return {
        type: 9,
        operator: ',',
        arguments: node.parts.map(toExpression),
      };
    case 'intersect':
      return {
        type: 9,
        operator: ' ',
        left: toExpression(node.left),
        right: toExpression(node.right),
      };
    case 'binary':
      return {
        type: 9,
        operator: node.op,
        left: toExpression(node.left),
        right: toExpression(node.right),
      };
    case 'unary':
      return {
        type: 9,
        operator: node.op,
        argument: toExpression(node.operand),
      };
    case 'percent':
      return { type: 9, operator: '%', argument: toExpression(node.operand) };
    case 'paren':
      return { type: 10, argument: toExpression(node.inner) };
    case 'function':
      return {
        type: 7,
        functionName: node.name,
        arguments: node.args.map(toExpression),
        _args: node.args,
        _name: node.name,
      };
    case 'array':
      return {
        type: 6,
        value: node.rows.map((row) => row.map(renderArrayValue)),
      };
    case 'spill':
      return { type: 12, argument: toExpression(node.ref) };
    case 'structured':
      return { type: 13, table: node.table, spec: node.spec };
    case 'call':
      return {
        type: 7,
        functionName: '(call)',
        callee: toExpression(node.callee),
        arguments: node.args.map(toExpression),
      };
  }
}

function renderArrayValue(node: AstNode): unknown {
  if (node.kind === 'number') return node.value;
  if (node.kind === 'string') return node.value;
  if (node.kind === 'boolean') return node.value;
  if (node.kind === 'error') return new CalcError(node.value);
  return null;
}
