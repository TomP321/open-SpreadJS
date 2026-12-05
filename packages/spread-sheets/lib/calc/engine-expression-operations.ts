import type { Worksheet } from '../model.ts';
import { AstNode, astToText, collectRefs, parseFormula } from './parser.ts';
import { getActiveCalcLanguagePackage } from './language-packages.ts';
import { AreaRef, isReference } from './values.ts';
import { fromExpression, toExpression } from './engine-ast.ts';
import {
  evaluateFormulaAsyncValue,
  evaluateFormulaValue,
} from './engine-eval.ts';
import type { CalcEngine } from './engine.ts';

export interface EngineExpressionOperationsMethods {
  evaluateFormulaValue(
    context: Worksheet | object,
    formula: string,
    baseRow?: number,
    baseCol?: number,
    useR1C1?: boolean,
    preserveArrayResult?: boolean,
  ): unknown;
  evaluateFormulaAsyncValue(
    context: Worksheet | object,
    formula: string,
    baseRow?: number,
    baseCol?: number,
  ): Promise<unknown>;
  resolveContextSheet(context: Worksheet | object): Worksheet | undefined;
  formulaRanges(
    formula: string,
    sheet: Worksheet,
    baseRow?: number,
    baseCol?: number,
    r1c1?: boolean,
  ): AreaRef[];
  astToExpression(ast: AstNode): unknown;
  expressionToText(expression: unknown, r1c1?: boolean): string;
}

export const engineExpressionOperationsMethods: EngineExpressionOperationsMethods &
  ThisType<CalcEngine> = {
  evaluateFormulaValue(
    context: Worksheet | object,
    formula: string,
    baseRow = 0,
    baseCol = 0,
    useR1C1 = false,
    preserveArrayResult = false,
  ): unknown {
    return evaluateFormulaValue(
      this,
      context,
      formula,
      baseRow,
      baseCol,
      useR1C1,
      preserveArrayResult,
    );
  },

  evaluateFormulaAsyncValue(
    context: Worksheet | object,
    formula: string,
    baseRow = 0,
    baseCol = 0,
  ): Promise<unknown> {
    return evaluateFormulaAsyncValue(this, context, formula, baseRow, baseCol);
  },

  resolveContextSheet(context: Worksheet | object): Worksheet | undefined {
    // The context may be a worksheet-like object or a descriptor with dynamic keys.
    const record = context as Record<string, unknown>;
    // Preserve the structural worksheet check (rather than imposing instanceof).
    if (context && typeof record.getRowCount === 'function')
      return context as Worksheet;
    const name = record.sheetName ?? record.name;
    if (typeof name === 'string') return this.sheetFromName(name);
    return this.workbook.sheets[0];
  },

  formulaRanges(
    formula: string,
    sheet: Worksheet,
    baseRow = 0,
    baseCol = 0,
    r1c1 = false,
  ): AreaRef[] {
    let ast: AstNode;
    try {
      // Public helper: accepts the active language package's formula form.
      ast = parseFormula(formula, {
        r1c1,
        language: getActiveCalcLanguagePackage(),
      });
    } catch {
      return [];
    }
    const ctx = this.contextFor(sheet, baseRow, baseCol);
    const result: AreaRef[] = [];
    for (const ref of collectRefs(ast)) {
      const value = this.evaluator.resolveRef(ref, ctx);
      if (isReference(value)) result.push(...value.areas);
    }
    return result;
  },

  astToExpression(ast: AstNode): unknown {
    return toExpression(ast);
  },

  expressionToText(expression: unknown, r1c1 = false): string {
    const ast = fromExpression(expression);
    return ast ? astToText(ast, { r1c1 }) : '';
  },
};
