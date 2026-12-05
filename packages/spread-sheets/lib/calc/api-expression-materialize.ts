import { Expression } from './api-expression-types.ts';
import { parseFormula } from './parser.ts';
import { getActiveCalcLanguagePackage } from './language-packages.ts';
import { engineOf } from './api-context.ts';
import { plainExpression } from './api-expression-encode.ts';

function materialize(raw: unknown): Expression {
  // Both encoders return structural expression records through an unknown boundary.
  const record = raw as Record<string, unknown>;
  const expression = new Expression(Number(record.type ?? 0));
  for (const [key, value] of Object.entries(record)) {
    if (key === 'arguments' && Array.isArray(value))
      expression[key] = value.map(materialize);
    else if (
      key === 'left' ||
      key === 'right' ||
      key === 'argument' ||
      key === 'callee'
    )
      expression[key] = value ? materialize(value) : value;
    else expression[key] = value;
  }
  // Expose operator leaves as their concrete expression types for compatibility.
  if (expression.type === 9) {
    const operator = String(expression.operator ?? '');
    if (operator === ':' || operator === ' ' || operator === ',') {
      // reference operators keep their operator expression shape
    }
  }
  return expression;
}

/**
 * Analizza il testo della formula in nodi Expression usando la lingua di calcolo attiva.
 * @param {boolean} [useR1C1] - Sceglie la sintassi R1C1 anziché A1.
 * @remarks baseRow e baseColumn sono attualmente ignorati; la formula non viene valutata.
 */
export function formulaToExpression(
  context: object,
  formula: string,
  baseRow = 0,
  baseColumn = 0,
  useR1C1 = false,
): Expression {
  void baseRow;
  void baseColumn;
  const ast = parseFormula(formula, {
    r1c1: useR1C1,
    language: getActiveCalcLanguagePackage(),
  });
  const engine = engineOf(context);
  const raw = engine?.astToExpression(ast) ?? plainExpression(ast);
  return materialize(raw);
}
