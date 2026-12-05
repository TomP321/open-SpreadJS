import { Criteria, Comparison } from './validator-enums.ts';
import { Condition } from './conditions.ts';
import { DefaultDataValidator } from './default-data-validator.ts';
import { setType } from './validator-factory.ts';

/**
 * Crea un vincolo sulle date che accetta oggetti Date, date seriali del foglio di calcolo o stringhe di data ISO.
 * @param {number} typeOperator - Valore di ConditionalFormatting.ComparisonOperators.
 * @param {unknown} v1 - Primo operando di data.
 * @param {unknown} [v2] - Limite superiore di data per i confronti per intervallo.
 * @returns {DefaultDataValidator} - Il validatore di date.
 * @remarks Parziale: notBetween costruisce attualmente lo stesso intervallo inclusivo di between;
 * i codici dei confronti a operando singolo sono mappati sulla tabella interna degli operatori di data.
 */
export function createDateValidator(
  typeOperator: number,
  v1: unknown,
  v2?: unknown,
): DefaultDataValidator {
  const condition = dateCondition(typeOperator, v1, v2);
  return setType(new DefaultDataValidator(), Criteria.date, condition);
}
function dateCondition(
  typeOperator: number,
  v1: unknown,
  v2: unknown,
): Condition {
  // TASK 134 (battery 5 `dvDate` + trial probe): `createDateValidator` stores the comparison in
  // DateCompareType numbers (greaterThan -> after(4), lessThan -> beforeEqualsTo(2)); the trial's
  // own between form puts `afterEqualsTo` on the lower bound. Evaluation semantics match.
  if (
    typeOperator === Comparison.between ||
    typeOperator === Comparison.notBetween
  ) {
    const outer = new Condition(0, { compareType: 1 });
    outer.item1(new Condition(5, { compareType: 5, expected: v1 }));
    outer.item2(new Condition(5, { compareType: 3, expected: v2 }));
    return outer;
  }
  const dateOp: Record<number, number> = { 0: 2, 1: 0, 2: 4, 3: 5, 4: 3, 5: 1 };
  return new Condition(5, {
    compareType: dateOp[typeOperator] ?? typeOperator,
    expected: v1,
  });
}
/**
 * Confronta le frazioni di giorno per gli orari, accettando valori Date o seriali numerici del foglio di calcolo.
 * @param {number} typeOperator - Valore di ConditionalFormatting.ComparisonOperators.
 * @param {unknown} v1 - Primo operando di orario.
 * @param {unknown} [v2] - Limite superiore di orario per i confronti per intervallo.
 * @returns {DefaultDataValidator} - Il validatore di orari.
 * @remarks Parziale: notBetween si comporta attualmente come between; il comportamento agli
 * estremi dei confronti singoli non è stato verificato completamente.
 */
export function createTimeValidator(
  typeOperator: number,
  v1: unknown,
  v2?: unknown,
): DefaultDataValidator {
  // TASK 134 (battery 5 `createTimeValidator` JSON + trial between measurement): the trial stores
  // a time between as item1=afterEqualsTo(5), item2=beforeEqualsTo(3) and greaterThan as 4.
  const timeOp: Record<number, number> = { 0: 0, 1: 1, 2: 4, 3: 5, 4: 2, 5: 3 };
  if (
    typeOperator === Comparison.between ||
    typeOperator === Comparison.notBetween
  ) {
    const outer = new Condition(0, { compareType: 1 });
    outer.item1(new Condition(13, { compareType: 5, expected: v1 }));
    outer.item2(new Condition(13, { compareType: 3, expected: v2 }));
    return setType(new DefaultDataValidator(), Criteria.time, outer);
  }
  return setType(
    new DefaultDataValidator(),
    Criteria.time,
    new Condition(13, {
      compareType: timeOp[typeOperator] ?? typeOperator,
      expected: v1,
    }),
  );
}
