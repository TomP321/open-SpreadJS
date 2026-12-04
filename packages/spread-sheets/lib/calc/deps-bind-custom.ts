import type { CalcEngine, FormulaCell } from './engine.ts';
import type { AstNode } from './parser.ts';
import type { CalcFunction } from './functions-api.ts';

/**
 * Records the user-registered functions this formula resolves *now*, so the
 * cell keeps evaluating with them after `removeCustomFunction` or
 * `clearCustomFunctions` (the trial caches the parsed model; only a re-parsed
 * formula - a new `setFormula` or `calculate(CalculationType.rebuild)` - starts
 * answering `#NAME?` for the removed name).
 */
export function bindCustomFunctions(engine: CalcEngine, cell: FormulaCell): void {
    let names: Set<string> | undefined;
    const walk = (node: AstNode): void => {
        switch (node.kind) {
            case 'function':
                (names ??= new Set<string>()).add(node.name.startsWith('_XLFN.') ? node.name.slice(6) : node.name);
                for (const arg of node.args) walk(arg);
                break;
            case 'range':
                walk(node.start);
                walk(node.end);
                break;
            case 'union':
                for (const part of node.parts) walk(part);
                break;
            case 'intersect':
            case 'binary':
                walk(node.left);
                walk(node.right);
                break;
            case 'unary':
            case 'percent':
                walk(node.operand);
                break;
            case 'paren':
                walk(node.inner);
                break;
            case 'array':
                for (const rowNodes of node.rows) for (const item of rowNodes) walk(item);
                break;
            case 'spill':
                walk(node.ref);
                break;
            case 'call':
                walk(node.callee);
                for (const arg of node.args) walk(arg);
                break;
            default:
                break;
        }
    };
    walk(cell.ast);
    if (!names?.size) return;
    const bound = new Map<string, CalcFunction>();
    for (const name of names) {
        const fn = engine.getRegisteredFunction(name, cell.sheet);
        if (fn) bound.set(name.toUpperCase(), fn);
    }
    if (bound.size) cell.customs = bound;
}
