import type { CalcEngine } from './engine.ts';
import type { AstNode } from './parser.ts';

export function isLocalVar(engine: CalcEngine, ast: AstNode, name: string): boolean {
    const upper = name.toUpperCase();
    const visit = (node: AstNode): boolean => {
      if (node.kind === 'function' && (node.name === 'LET' || node.name === 'LAMBDA')) {
        if (node.name === 'LET') {
          for (let i = 0; i + 1 < node.args.length; i += 2) {
            const first = node.args[i]!;
            if (first.kind === 'name' && first.name.toUpperCase() === upper) return true;
          }
          return node.args.some(visit);
        }
        for (let i = 0; i < node.args.length - 1; i++) {
          const param = node.args[i]!;
          if (param.kind === 'name' && param.name.toUpperCase() === upper) return true;
        }
        return false;
      }
      switch (node.kind) {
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
