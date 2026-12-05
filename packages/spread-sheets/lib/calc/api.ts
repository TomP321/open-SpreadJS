import {
  ExpressionType,
  Expression,
  RangeReferenceRelative,
} from './api-expression-types.ts';
import { CalcError, CalcArray } from './values.ts';
import { evaluateFormula, evaluateFormulaAsync } from './api-context.ts';
import { formulaToExpression } from './api-expression-materialize.ts';
import { expressionToFormula } from './api-expression-decode.ts';
import { formulaToRanges } from './api-ranges.ts';
import { rangeToFormula, rangesToFormula } from './api-range-format.ts';
import { goalSeek } from './api-goal-seek.ts';
import {
  AsyncEvaluateContext,
  AsyncFunction,
  AsyncFunctionEvaluateMode,
  Function,
  defineGlobalCustomFunction,
  findGlobalFunction,
  removeGlobalFunction,
} from './functions-api.ts';
import {
  languagePackages,
  getActiveCalcLanguagePackage,
  addCalcLanguagePackageDescriptions,
} from './language-packages.ts';
import { registerItalianCalcLanguagePackage } from './italian-language-package.ts';

// The core ships the built-in Italian package REGISTRY entry (TASK 89). Activation still
// requires `GC.Spread.CalcEngine.LanguagePackages.languagePackages('it')`, so a workbook
// without a package behaves exactly as before this feature existed.
registerItalianCalcLanguagePackage();

export {
  ExpressionType,
  Expression,
  RangeReferenceRelative,
} from './api-expression-types.ts';
export { evaluateFormula, evaluateFormulaAsync } from './api-context.ts';
export { expressionToFormula } from './api-expression-decode.ts';
export { formulaToRanges } from './api-ranges.ts';
export type { FormulaRange } from './api-ranges.ts';
export { goalSeek } from './api-goal-seek.ts';
export { rangeToFormula, rangesToFormula } from './api-range-format.ts';
export { formulaToExpression } from './api-expression-materialize.ts';
export { CalcArray, CalcError } from './values.ts';
export {
  AsyncEvaluateContext,
  AsyncFunction,
  AsyncFunctionEvaluateMode,
  Function,
  defineGlobalCustomFunction,
  findGlobalFunction,
  removeGlobalFunction,
} from './functions-api.ts';
export { translateRefs } from './parser.ts';
export { isError } from './values.ts';

/** The GC.Spread.Sheets.CalcEngine namespace object. */
export const CalcEngineApi = {
  ExpressionType,
  Expression,
  CalcError,
  CalcArray,
  evaluateFormula,
  evaluateFormulaAsync,
  formulaToExpression,
  expressionToFormula,
  formulaToRanges,
  rangeToFormula,
  rangesToFormula,
  goalSeek,
  RangeReferenceRelative,
};

/** The GC.Spread.CalcEngine namespace object. */
export const GlobalCalcEngineApi = {
  ExpressionType,
  Expression,
  CalcError,
  CalcArray,
  AsyncEvaluateContext,
  AsyncFunction,
  AsyncFunctionEvaluateMode,
  Function,
  Functions: {
    defineGlobalCustomFunction,
    findGlobalFunction,
    removeGlobalFunction,
    Function,
    AsyncFunction,
    AsyncEvaluateContext,
    AsyncFunctionEvaluateMode,
  },
  ExcelCompatibleCalcMode: false,
  // TASK 89: real implementation of the public d.ts contract
  // (`GC.Spread.CalcEngine.LanguagePackages.languagePackages(languageName?)`).
  // `_activeLanguagePackage` is the add-in accessor for the live package object (name map +
  // separators) and `_addDescriptions` merges localized function descriptions into a registered
  // package (the Designer's resource packages call it for the autocomplete); both are our
  // extensions, not part of the official surface.
  LanguagePackages: {
    languagePackages,
    _activeLanguagePackage: getActiveCalcLanguagePackage,
    _addDescriptions: addCalcLanguagePackageDescriptions,
  },
};
