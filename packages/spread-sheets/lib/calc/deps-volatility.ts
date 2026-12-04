import type { CalcEngine } from './engine.ts';
import type { AstNode } from './parser.ts';
import type { Worksheet } from '../worksheet.ts';

/** Function names that always re-evaluate (the trial's volatility list). */
const VOLATILE_FUNCTION_NAMES = ['NOW', 'TODAY', 'RAND', 'RANDBETWEEN', 'RANDARRAY', 'OFFSET', 'INDIRECT', 'CELL', 'INFO'];

export function isVolatileAst(engine: CalcEngine, ast: AstNode, sheet: Worksheet): boolean {
    const visit = (node: AstNode): boolean => {
      switch (node.kind) {
        case 'function': {
          const name = node.name.replace(/^_XLFN\./, '');
          if (VOLATILE_FUNCTION_NAMES.includes(name)) return true;
          const custom = engine.getCustomFunction(name, sheet);
          if (custom?.isVolatile?.()) return true;
          return node.args.some(visit);
        }
        case 'binary':
          return visit(node.left) || visit(node.right);
        case 'unary':
        case 'percent':
          return visit(node.operand);
        case 'paren':
          return visit(node.inner);
        case 'range':
          return visit(node.start) || visit(node.end);
        case 'union':
          return node.parts.some(visit);
        case 'intersect':
          return visit(node.left) || visit(node.right);
        case 'array':
          return node.rows.some((row) => row.some(visit));
        case 'spill':
          return visit(node.ref);
        case 'call':
          return visit(node.callee) || node.args.some(visit);
        default:
          return false;
      }
    };
    return visit(ast);
}
