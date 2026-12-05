import type { CalcEngine, FormulaCell } from './engine.ts';
import { AstNode } from './parser.ts';

export function registerStructuredDependencies(
  engine: CalcEngine,
  cell: FormulaCell,
): void {
  const visit = (node: AstNode): void => {
    switch (node.kind) {
      case 'structured': {
        const areas = engine.resolveStructuredAreas(
          node.table,
          node.spec,
          cell.sheet,
          cell.row,
          cell.col,
        );
        for (const area of areas ?? [])
          engine.addRangeDependency(
            cell,
            area.sheet,
            area.r1,
            area.c1,
            area.r2,
            area.c2,
          );
        break;
      }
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
  visit(cell.ast);
}

export function registerTableNameDependencies(
  engine: CalcEngine,
  cell: FormulaCell,
): void {
  const visit = (node: AstNode): void => {
    switch (node.kind) {
      case 'name': {
        if (
          node.sheet &&
          node.sheet.toLowerCase() !== cell.sheet.name().toLowerCase()
        )
          return;
        const table = cell.sheet.tables?.findByName(node.name);
        if (table) {
          const data = table.dataRange();
          engine.addRangeDependency(
            cell,
            cell.sheet,
            data.row,
            data.col,
            data.row + data.rowCount - 1,
            data.col + data.colCount - 1,
          );
        }
        break;
      }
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
  visit(cell.ast);
}
