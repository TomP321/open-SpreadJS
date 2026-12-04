/**
 * Pivot formula engine (TASK 42 item 1).
 * Small tokenizer/parser/evaluator for the expressions used by pivot
 * calculated fields (`=Amount/454`) and calculated items
 * (`=Buyer[Mom]+Buyer[Dad]`). Field names may contain spaces; references of
 * the form `Field[Item]` address a single item of a source field.
 */
export type { CalcValue, CalcContext } from './calc-model.ts';
export { parseCalcFormula, calcFormulaFieldNames } from './calc-parse.ts';
export { evaluateCalcNode, evaluateCalcFormula } from './calc-evaluation.ts';
