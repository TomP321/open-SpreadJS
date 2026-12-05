import { Criteria } from './validator-enums.ts';
import { Condition } from './conditions.ts';
import { DefaultDataValidator } from './default-data-validator.ts';

export function setType(
  validator: DefaultDataValidator,
  type: number,
  condition: Condition,
): DefaultDataValidator {
  validator.type(type);
  validator.condition(condition);
  condition.ignoreBlank(true);
  return validator;
}
/**
 * Accetta valori da una stringa che contiene un elenco letterale.
 * @param {string} source - Valori separati da virgole; gli spazi iniziali e finali vengono rimossi.
 * @returns {DefaultDataValidator} - Il validatore di elenco, con valori vuoti ammessi e menu a discesa abilitato di default.
 */
export function createListValidator(source: string): DefaultDataValidator {
  return setType(
    new DefaultDataValidator(),
    Criteria.list,
    Condition.fromSource(source),
  );
}
/**
 * Ricava i valori ammessi da un intervallo del foglio o da una formula, con prefisso = facoltativo.
 * @param {string} formula - Indirizzo dell’intervallo (es. "$A$1:$A$3") o espressione di formula.
 * @returns {DefaultDataValidator} - Il validatore di elenco; passa il foglio di lavoro a getValidList o isValid.
 */
export function createFormulaListValidator(
  formula: string,
): DefaultDataValidator {
  const normalized = formula.startsWith('=') ? formula.slice(1) : formula;
  return setType(
    new DefaultDataValidator(),
    Criteria.list,
    Condition.fromFormula(normalized),
  );
}
/**
 * Usa il risultato booleano di una formula del foglio, anziché confrontare il valore fornito.
 * @param {string} formula - Espressione valutata nella cella di base della validazione; il prefisso = è facoltativo.
 * @returns {DefaultDataValidator} - Il validatore personalizzato, che rifiuta risultati false, errori o valutazioni non riuscite.
 */
export function createFormulaValidator(formula: string): DefaultDataValidator {
  const normalized = formula.startsWith('=') ? formula.slice(1) : formula;
  const condition = new Condition(4, {
    customValueType: 4,
    formula: normalized,
  });
  return setType(new DefaultDataValidator(), Criteria.custom, condition);
}
