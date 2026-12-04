import type { CalcEngine } from './engine.ts';
import type { Worksheet } from '../worksheet.ts';
import { error, ErrorCode, isReference, isArray, isLambda, ErrorThrown } from './values.ts';
import { parseFormula } from './parser.ts';
import { getActiveCalcLanguagePackage } from './language-packages.ts';
import { EvalContext, toMatrix, implicitIntersect, ExternalRangeArray, scalar } from './evaluate.ts';

export function evaluateFormulaValue(engine: CalcEngine,
    context: Worksheet | object,
    formula: string,
    baseRow = 0,
    baseCol = 0,
    useR1C1 = false,
    preserveArrayResult = false,
  ): unknown {
    const sheet = engine.resolveContextSheet(context);
    if (!sheet) return error(ErrorCode.value);
    // Public CalcEngine.evaluateFormula: user input, so the active language package applies.
    const ast = parseFormula(formula, { r1c1: useR1C1, language: getActiveCalcLanguagePackage() });
    const ctx: EvalContext = {
      host: engine,
      sheet,
      row: baseRow,
      col: baseCol,
      arrayMode: preserveArrayResult,
    };
    try {
      const result = engine.evaluator.evaluate(ast, ctx);
      if (isReference(result)) {
        if (preserveArrayResult) return toMatrix(ctx, result);
        const scalarResult = implicitIntersect(ctx, result);
        return scalarResult === null ? 0 : scalarResult;
      }
      if (isArray(result)) {
        if (preserveArrayResult) return result.array;
        return result instanceof ExternalRangeArray ? scalar(ctx, result) : result.at(0, 0);
      }
      if (isLambda(result)) return error(ErrorCode.value);
      return result === undefined ? null : result;
    } catch (thrown) {
      if (thrown instanceof ErrorThrown) return thrown.value;
      throw thrown;
    }
}

export function evaluateFormulaAsyncValue(engine: CalcEngine,
    context: Worksheet | object,
    formula: string,
    baseRow = 0,
    baseCol = 0,
  ): Promise<unknown> {
    try {
      return Promise.resolve(engine.evaluateFormulaValue(context, formula, baseRow, baseCol));
    } catch (thrown) {
      return Promise.reject(thrown);
    }
}
