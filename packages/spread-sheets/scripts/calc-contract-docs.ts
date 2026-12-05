import { originalDeclarationDoc } from './contract-docs.ts';

/** Raccoglie la documentazione delle API pubbliche di espressione, calcolo e funzioni personalizzate. */
export function calcContractDocs(): Map<string, string> {
  const docs = new Map<string, string>();
  const groups = {
    'GC.Spread.CalcEngine': {
      AsyncEvaluateContext: 'custom-function-async.ts',
      CalcArray: 'value-array.ts',
      CalcError: 'value-errors.ts',
      Expression: 'api-expression-types.ts',
      ExpressionType: 'api-expression-types.ts',
    },
    'GC.Spread.CalcEngine.Functions': {
      AsyncFunction: 'custom-function-async.ts',
      AsyncFunctionEvaluateMode: 'custom-function-async.ts',
      Function: 'custom-function.ts',
      defineGlobalCustomFunction: 'custom-function-registry.ts',
      findGlobalFunction: 'custom-function-registry.ts',
      removeGlobalFunction: 'custom-function-registry.ts',
    },
    'GC.Spread.CalcEngine.LanguagePackages': {
      languagePackages: 'language-package-registry.ts',
    },
    'GC.Spread.Sheets.CalcEngine': {
      evaluateFormula: 'api-context.ts',
      evaluateFormulaAsync: 'api-context.ts',
      expressionToFormula: 'api-expression-decode.ts',
      formulaToExpression: 'api-expression-materialize.ts',
      formulaToRanges: 'api-ranges.ts',
      goalSeek: 'api-goal-seek.ts',
      RangeReferenceRelative: 'api-expression-types.ts',
      rangesToFormula: 'api-range-format.ts',
      rangeToFormula: 'api-range-format.ts',
    },
  };
  for (const [namespace, sources] of Object.entries(groups)) {
    for (const [name, file] of Object.entries(sources)) {
      docs.set(
        `${namespace}.${name}`,
        originalDeclarationDoc(name, `calc/${file}`),
      );
    }
  }
  for (const name of ['CalculationMode', 'CalculationType']) {
    const path = `GC.Spread.Sheets.${name}`;
    docs.set(path, originalDeclarationDoc(path, 'generated/enums.ts'));
  }
  return docs;
}
