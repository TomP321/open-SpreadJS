import type { CalcEngine } from './engine.ts';
import { AstNode } from './parser.ts';
import type { Worksheet } from '../worksheet.ts';
import { getBuiltin } from './evaluate.ts';

export const DYNAMIC_GATED_NAMES: ReadonlySet<string> = new Set([
  'SEQUENCE', 'SORT', 'SORTBY', 'UNIQUE', 'FILTER', 'TAKE', 'DROP', 'VSTACK', 'HSTACK', 'TOCOL', 'TOROW',
  'WRAPROWS', 'WRAPCOLS', 'EXPAND', 'CHOOSECOLS', 'CHOOSEROWS', 'TEXTSPLIT', 'MAP', 'REDUCE', 'SCAN',
  'BYROW', 'BYCOL', 'MAKEARRAY', 'RANDARRAY',
]);

export function validate(engine: CalcEngine, ast: AstNode, sheet: Worksheet): void {
    const visit = (node: AstNode): void => {
      switch (node.kind) {
        case 'function': {
          const name = node.name.replace(/^_XLFN\./, '');
          const builtin = getBuiltin(name);
          const custom = engine.getCustomFunction(name, sheet);
          /* TASK 124 (measured on the official trial): a workbook with dynamic arrays off
           * rejects `SEQUENCE(...)` etc. with `#NAME?` at evaluation time for ANY argument
           * count — the trial does not run the arity gate for those names first. */
          const gated = builtin && DYNAMIC_GATED_NAMES.has(name) && !engine.allowDynamicArray();
          if (!gated) {
            const min = builtin?.min ?? custom?.minArgs;
            const max = builtin?.max ?? custom?.maxArgs;
            if (min !== undefined) {
              const high = max === undefined ? min : max;
              if (node.args.length < min || node.args.length > high) throw new Error('Invalid Formula');
            }
            /* TASK 124: LET/LAMBDA argument shapes are validated at parse time (official
             * `=LET(1,2,3)` and `=LAMBDA(1,2,3)` reject with an "Invalid formula" throw). */
            if (name === 'LET') {
              for (let i = 0; i + 1 < node.args.length; i += 2) {
                const slot = node.args[i];
                if (slot.kind !== 'name' || slot.sheet) throw new Error('Invalid Formula');
              }
            }
            if (name === 'LAMBDA') {
              for (let i = 0; i + 1 < node.args.length; i++) {
                const param = node.args[i];
                if (param.kind !== 'name' || param.sheet) throw new Error('Invalid Formula');
              }
            }
          }
          for (const arg of node.args) visit(arg);
          break;
        }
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
        case 'range':
          visit(node.start);
          visit(node.end);
          break;
        case 'union':
          for (const part of node.parts) visit(part);
          break;
        case 'intersect':
          visit(node.left);
          visit(node.right);
          break;
        case 'array':
          for (const row of node.rows) for (const value of row) visit(value);
          break;
        case 'spill':
          visit(node.ref);
          break;
        case 'call':
          visit(node.callee);
          for (const arg of node.args) visit(arg);
          break;
        default:
          break;
      }
    };
    visit(ast);
}
