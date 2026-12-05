import { instanceProperties } from '../not-implemented.ts';

/** Codici numerici che identificano i dati di un nodo di formula analizzato. Non tutti i codici dispongono di un decodificatore di espressioni autonomo. */
export const ExpressionType = {
  unknow: 0,
  reference: 1,
  number: 2,
  string: 3,
  boolean: 4,
  error: 5,
  array: 6,
  function: 7,
  name: 8,
  operator: 9,
  parentheses: 10,
  missingArgument: 11,
  expand: 12,
  structReference: 13,
  LocalName: 100,
} as const;

/**
 * Record di un nodo a struttura aperta prodotto da formulaToExpression; type identifica i dati contenuti.
 * Usa expressionToFormula per riconvertire l'albero analizzato in testo di formula.
 */
export class Expression {
  // TASK 102: declared data property — the standard lazy prototype accessor keeps the
  // member descriptor real; expressions built by the parser store their own `type`.
  declare type: number;
  [key: string]: unknown;
  constructor(type?: number) {
    if (type !== undefined) this.type = type;
  }
}
instanceProperties(Expression, 'type');

/** Maschera di bit che seleziona le componenti relative di riga e colonna a ciascun estremo di un intervallo. */
// Preserve the public literal flag types rather than widening them to number.
export const RangeReferenceRelative = {
  allAbsolute: 0,
  startRowRelative: 1,
  startColRelative: 2,
  endRowRelative: 4,
  endColRelative: 8,
  rowRelative: 5,
  colRelative: 10,
  allRelative: 15,
} as const;
