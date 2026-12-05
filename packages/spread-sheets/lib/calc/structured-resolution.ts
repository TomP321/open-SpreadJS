import type { CalcEngine } from './engine.ts';
import { AstNode } from './parser.ts';
import type { Worksheet } from '../worksheet.ts';
import { Value, error, ErrorCode, ReferenceValue } from './values.ts';

export function validateStructured(
  engine: CalcEngine,
  ast: AstNode,
  sheet: Worksheet,
  row: number,
  col: number,
): void {
  const visit = (node: AstNode): void => {
    switch (node.kind) {
      case 'structured':
        if (
          !engine.resolveStructuredAreas(node.table, node.spec, sheet, row, col)
        )
          throw new Error('Invalid Formula');
        break;
      case 'range':
        visit(node.start);
        visit(node.end);
        break;
      case 'union':
        node.parts.forEach(visit);
        break;
      case 'intersect':
        visit(node.left);
        visit(node.right);
        break;
      case 'binary':
        visit(node.left);
        visit(node.right);
        break;
      case 'unary':
      case 'percent':
        visit(node.operand);
        break;
      case 'paren':
        visit(node.inner);
        break;
      case 'function':
        node.args.forEach(visit);
        break;
      case 'spill':
        visit(node.ref);
        break;
      case 'call':
        visit(node.callee);
        node.args.forEach(visit);
        break;
      default:
        break;
    }
  };
  visit(ast);
}

export function resolveStructured(
  engine: CalcEngine,
  table: string,
  spec: string,
  sheet: Worksheet,
  row: number,
  col: number,
): Value {
  let tableName = table;
  if (table.includes('!')) tableName = table.slice(table.lastIndexOf('!') + 1);
  if (!tableName) tableName = engine.implicitTableName(sheet, row, col);
  const found = sheet.tables?.findByName(tableName);
  if (!found) return error(ErrorCode.ref);
  if (/#totals/i.test(spec) && found.footerIndex() < 0)
    return error(ErrorCode.ref);
  if (/#headers/i.test(spec) && found.headerIndex() < 0)
    return error(ErrorCode.ref);
  const areas = engine.resolveStructuredAreas(table, spec, sheet, row, col);
  if (!areas || !areas.length)
    return error(/@|#This Row/i.test(spec) ? ErrorCode.value : ErrorCode.ref);
  return new ReferenceValue(areas);
}
