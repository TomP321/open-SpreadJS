import { Criteria } from './validator-enums.ts';
import { Condition } from './conditions.ts';
import { DefaultDataValidator } from './default-data-validator.ts';


export function setType(validator: DefaultDataValidator, type: number, condition: Condition): DefaultDataValidator {
  validator.type(type);
  validator.condition(condition);
  condition.ignoreBlank(true);
  return validator;
}
export function createListValidator(source: string): DefaultDataValidator {
  return setType(new DefaultDataValidator(), Criteria.list, Condition.fromSource(source));
}
export function createFormulaListValidator(formula: string): DefaultDataValidator {
  const normalized = formula.startsWith('=') ? formula.slice(1) : formula;
  return setType(new DefaultDataValidator(), Criteria.list, Condition.fromFormula(normalized));
}
export function createFormulaValidator(formula: string): DefaultDataValidator {
  const normalized = formula.startsWith('=') ? formula.slice(1) : formula;
  const condition = new Condition(4, { customValueType: 4, formula: normalized });
  return setType(new DefaultDataValidator(), Criteria.custom, condition);
}
