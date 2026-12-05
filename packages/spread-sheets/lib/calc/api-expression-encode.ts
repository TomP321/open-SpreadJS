import type { AstNode } from './ast.ts';
import { parseFormula } from './parser.ts';

export function plainExpression(ast: ReturnType<typeof parseFormula>): unknown {
  switch (ast.kind) {
    case 'number':
      return { type: 2, value: ast.value };
    case 'string':
      return { type: 3, value: ast.value };
    case 'boolean':
      return { type: 4, value: ast.value };
    case 'error':
      return { type: 5, value: ast.value };
    case 'missing':
      return { type: 11 };
    case 'name':
      return { type: 8, name: ast.name, sheet: ast.sheet };
    case 'ref':
      return {
        type: 1,
        row: ast.r1,
        column: ast.c1,
        rowCount: ast.r2 - ast.r1 + 1,
        columnCount: ast.c2 - ast.c1 + 1,
        sheet: ast.sheet,
        _node: ast,
      };
    case 'function':
      return {
        type: 7,
        functionName: ast.name,
        arguments: ast.args.map(plainExpression),
        _args: ast.args,
        _name: ast.name,
      };
    case 'array':
      return {
        type: 6,
        value: ast.rows.map((row) => row.map(plainArrayValue)),
      };
    case 'range':
      return {
        type: 9,
        operator: ':',
        left: plainExpression(ast.start),
        right: plainExpression(ast.end),
      };
    case 'union':
      return {
        type: 9,
        operator: ',',
        arguments: ast.parts.map(plainExpression),
      };
    case 'intersect':
      return {
        type: 9,
        operator: ' ',
        left: plainExpression(ast.left),
        right: plainExpression(ast.right),
      };
    case 'binary':
      return {
        type: 9,
        operator: ast.op,
        left: plainExpression(ast.left),
        right: plainExpression(ast.right),
      };
    case 'unary':
      return {
        type: 9,
        operator: ast.op,
        argument: plainExpression(ast.operand),
      };
    case 'percent':
      return { type: 9, operator: '%', argument: plainExpression(ast.operand) };
    case 'paren':
      return { type: 10, argument: plainExpression(ast.inner) };
    case 'spill':
      return { type: 12, argument: plainExpression(ast.ref) };
    case 'structured':
      return { type: 13, table: ast.table, spec: ast.spec };
    case 'call':
      return {
        type: 7,
        functionName: '(call)',
        callee: plainExpression(ast.callee),
        arguments: ast.args.map(plainExpression),
      };
  }
}

function plainArrayValue(item: AstNode): unknown {
  switch (item.kind) {
    case 'number':
    case 'string':
    case 'boolean':
      return item.value;
    default:
      return null;
  }
}
