import type { Node } from './calc-model.ts';
import { Parser } from './calc-grammar.ts';
import { tokenize } from './calc-tokenizer.ts';
export function parseCalcFormula(formula: string): Node | undefined {
  if (formula === undefined || formula === null) return undefined;
  const trimmed = String(formula).trim().replace(/^=/, '');
  if (!trimmed) return undefined;
  const tokens = tokenize(trimmed);
  if (!tokens.length) return undefined;
  try {
    return new Parser(tokens).parse();
  } catch {
    return undefined;
  }
}

/** Field references used by the expression (bare names), for dependency checks. */
export function calcFormulaFieldNames(formula: string): string[] {
  const node = parseCalcFormula(formula);
  const out = new Set<string>();
  const walk = (n: Node | undefined): void => {
    if (!n) return;
    switch (n.kind) {
      case 'name':
        out.add(n.value);
        break;
      case 'item':
        out.add(n.field);
        break;
      case 'unary':
        walk(n.operand);
        break;
      case 'binary':
        walk(n.left);
        walk(n.right);
        break;
      case 'call':
        n.args.forEach(walk);
        break;
      default:
        break;
    }
  };
  walk(node);
  return [...out];
}
