import type { CalcContext, CalcValue, Node } from './calc-model.ts';
import { toNumber, looseEqual, compareValues } from './calc-coercion.ts';
import { callFunction } from './calc-functions.ts';
import { parseCalcFormula } from './calc-parse.ts';
export function evaluateCalcNode(node: Node, ctx: CalcContext): CalcValue {
  switch (node.kind) {
    case 'num':
      return node.value;
    case 'str':
      return node.value;
    case 'bool':
      return node.value;
    case 'name':
      return ctx.field(node.value);
    case 'item':
      return ctx.item(node.field, node.item);
    case 'unary':
      return -toNumber(evaluateCalcNode(node.operand, ctx));
    case 'call':
      return callFunction(
        node.name,
        node.args.map((arg) => evaluateCalcNode(arg, ctx)),
        ctx,
      );
    case 'binary': {
      const left = evaluateCalcNode(node.left, ctx);
      const right = evaluateCalcNode(node.right, ctx);
      switch (node.op) {
        case '+':
          return toNumber(left) + toNumber(right);
        case '-':
          return toNumber(left) - toNumber(right);
        case '*':
          return toNumber(left) * toNumber(right);
        case '/': {
          const divisor = toNumber(right);
          if (!divisor) return ctx.error?.('#DIV/0!') ?? null;
          return toNumber(left) / divisor;
        }
        case '^':
          return toNumber(left) ** toNumber(right);
        case '&':
          return String(left ?? '') + String(right ?? '');
        case '=':
          return looseEqual(left, right);
        case '<>':
          return !looseEqual(left, right);
        case '<':
          return compareValues(left, right) < 0;
        case '>':
          return compareValues(left, right) > 0;
        case '<=':
          return compareValues(left, right) <= 0;
        case '>=':
          return compareValues(left, right) >= 0;
        default:
          return null;
      }
    }
    default:
      return null;
  }
}
/** Parse + evaluate a stored formula string. */
export function evaluateCalcFormula(
  formula: string,
  ctx: CalcContext,
): CalcValue {
  const node = parseCalcFormula(formula);
  if (!node) return null;
  return evaluateCalcNode(node, ctx);
}
