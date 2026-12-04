import { Criteria } from './validator-enums.ts';
import { Condition } from './conditions.ts';
import { DefaultDataValidator } from './default-data-validator.ts';


export function setType(validator: DefaultDataValidator, type: number, condition: Condition): DefaultDataValidator {
  validator.type(type);
  validator.condition(condition);
  condition.ignoreBlank(true);
  return validator;
}
/**
 * Accepts choices from a literal list string.
 * @param source Comma-separated choices; surrounding whitespace is trimmed.
 * @returns A list validator with blank values allowed and its dropdown enabled by default.
 */
export function createListValidator(source: string): DefaultDataValidator {
  return setType(new DefaultDataValidator(), Criteria.list, Condition.fromSource(source));
}
/**
 * Resolves allowed choices from a worksheet range or formula, with an optional leading =.
 * @param formula Range address (e.g. "$A$1:$A$3") or formula expression.
 * @returns A list validator; pass the worksheet to getValidList or isValid.
 */
export function createFormulaListValidator(formula: string): DefaultDataValidator {
  const normalized = formula.startsWith('=') ? formula.slice(1) : formula;
  return setType(new DefaultDataValidator(), Criteria.list, Condition.fromFormula(normalized));
}
/**
 * Uses a worksheet formula as a truth test, rather than comparing the supplied candidate.
 * @param formula Expression evaluated at the validation base cell; a leading = is optional.
 * @returns A custom validator that rejects false, error or failed evaluation results.
 */
export function createFormulaValidator(formula: string): DefaultDataValidator {
  const normalized = formula.startsWith('=') ? formula.slice(1) : formula;
  const condition = new Condition(4, { customValueType: 4, formula: normalized });
  return setType(new DefaultDataValidator(), Criteria.custom, condition);
}
