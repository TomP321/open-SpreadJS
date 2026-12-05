import { Criteria, Comparison } from './validator-enums.ts';
import { Condition } from './conditions.ts';
import { DefaultDataValidator } from './default-data-validator.ts';
import { setType } from './validator-factory.ts';

/**
 * Crea un vincolo numerico che accetta valori decimali, a meno che non siano richiesti numeri interi.
 * @param {number} typeOperator - Valore di ConditionalFormatting.ComparisonOperators.
 * @param {unknown} v1 - Primo operando del confronto.
 * @param {unknown} [v2] - Secondo operando per gli operatori di intervallo; between include gli estremi.
 * @param {boolean | undefined} [isIntegerValue] - Se true, richiede valori interi.
 * @returns {DefaultDataValidator} - Il validatore numerico.
 * @remarks Parziale: per notBetween il valutatore delle relazioni usa attualmente AND, non OR.
 */
export function createNumberValidator(
  typeOperator: number,
  v1: unknown,
  v2?: unknown,
  isIntegerValue?: boolean,
): DefaultDataValidator {
  const type = isIntegerValue ? Criteria.wholeNumber : Criteria.decimalValues;
  const condition = numberCondition(
    typeOperator,
    v1,
    v2,
    !!isIntegerValue,
    isIntegerValue !== undefined,
  );
  return setType(new DefaultDataValidator(), type, condition);
}
function numberCondition(
  typeOperator: number,
  v1: unknown,
  v2: unknown,
  integer: boolean,
  integerGiven: boolean,
): Condition {
  // TASK 134 (battery 5 `dvTypes` probe): `integerValue` is stored only when the caller passed the
  // fourth argument — `createNumberValidator(greaterThan, 5.5)` has none, `(..., true)` has it.
  const withInt = integer && integerGiven;
  if (
    typeOperator === Comparison.between ||
    typeOperator === Comparison.notBetween
  ) {
    const low =
      typeOperator === Comparison.between
        ? Comparison.greaterThanOrEqualsTo
        : Comparison.lessThan;
    const high =
      typeOperator === Comparison.between
        ? Comparison.lessThanOrEqualsTo
        : Comparison.greaterThan;
    const outer = new Condition(0, {
      compareType: typeOperator === Comparison.between ? 1 : 0,
    });
    outer.item1(
      new Condition(1, {
        compareType: low,
        expected: v1,
        ...(withInt ? { integerValue: true } : {}),
      }),
    );
    outer.item2(
      new Condition(1, {
        compareType: high,
        expected: v2,
        ...(withInt ? { integerValue: true } : {}),
      }),
    );
    return outer;
  }
  return new Condition(1, {
    compareType: typeOperator,
    expected: v1,
    ...(withInt ? { integerValue: true } : {}),
  });
}
/**
 * Confronta la lunghezza del valore convertito in testo (unità di codice UTF-16 di JavaScript).
 * @param {number} typeOperator - Valore di ConditionalFormatting.ComparisonOperators.
 * @param {unknown} v1 - Primo operando di lunghezza.
 * @param {unknown} [v2] - Secondo operando per gli operatori di intervallo.
 * @returns {DefaultDataValidator} - Il validatore della lunghezza del testo.
 * @remarks Parziale: notBetween non è completo perché la valutazione delle relazioni usa attualmente AND.
 */
export function createTextLengthValidator(
  typeOperator: number,
  v1: unknown,
  v2?: unknown,
): DefaultDataValidator {
  if (
    typeOperator === Comparison.between ||
    typeOperator === Comparison.notBetween
  ) {
    const between = typeOperator === Comparison.between;
    const outer = new Condition(0, { compareType: between ? 1 : 0 });
    outer.item1(
      new Condition(7, {
        compareType: between
          ? Comparison.greaterThanOrEqualsTo
          : Comparison.lessThan,
        expected: v1,
      }),
    );
    outer.item2(
      new Condition(7, {
        compareType: between
          ? Comparison.lessThanOrEqualsTo
          : Comparison.greaterThan,
        expected: v2,
      }),
    );
    return setType(new DefaultDataValidator(), Criteria.textLength, outer);
  }
  return setType(
    new DefaultDataValidator(),
    Criteria.textLength,
    new Condition(7, { compareType: typeOperator, expected: v1 }),
  );
}
