import { type CalcEngine } from './engine.ts';
import { type Workbook } from '../workbook.ts';
import { error, ErrorCode } from './values.ts';

export function engineOf(context: unknown): CalcEngine | undefined {
  if (!context || typeof context !== 'object') return undefined;
  // The context accepts structural workbook/sheet objects, not just class instances.
  const record = context as { getParent?: () => Workbook };
  const parent = record.getParent?.();
  if (parent && typeof parent._calcEngine === 'function')
    return parent._calcEngine();
  // No nominal check: direct workbook-like contexts use the same duck-typed method.
  const workbook = context as Workbook;
  if (typeof workbook._calcEngine === 'function') return workbook._calcEngine();
  return undefined;
}

/**
 * Valuta il testo di una formula senza scriverla in una cella.
 * @param {object} context - Workbook o foglio collegato; in assenza di un motore restituisce un CalcError.
 * @param {number | undefined} [baseRow] - Riga di valutazione a partire da zero, usata per riferimenti relativi e funzioni contestuali.
 * @param {number | undefined} [baseColumn] - Colonna di valutazione a partire da zero.
 * @param {boolean | undefined} [useR1C1] - Analizza riferimenti R1C1 anziché A1; usa la lingua di calcolo attiva.
 * @param {boolean | undefined} [preserveArrayResult] - Restituisce una matrice bidimensionale di valori anziché uno scalare.
 * @returns {unknown} - Valore calcolato o CalcError, non una Promise.
 */
export function evaluateFormula(
  context: object,
  formula: string,
  baseRow?: number,
  baseColumn?: number,
  useR1C1?: boolean,
  preserveArrayResult?: boolean,
): unknown {
  const engine = engineOf(context);
  if (!engine) return error(ErrorCode.value);
  return engine.evaluateFormulaValue(
    context,
    formula,
    baseRow ?? 0,
    baseColumn ?? 0,
    useR1C1,
    preserveArrayResult,
  );
}

/**
 * Wrapper basato su Promise per la valutazione immediata di una formula in notazione A1.
 * @param {number | undefined} [baseRow] - Riga di valutazione a partire da zero.
 * @param {number | undefined} [baseColumn] - Colonna di valutazione a partire da zero.
 * @remarks Non pianifica il calcolo in background né attende le funzioni personalizzate asincrone.
 */
export function evaluateFormulaAsync(
  context: object,
  formula: string,
  baseRow?: number,
  baseColumn?: number,
): Promise<unknown> {
  const engine = engineOf(context);
  if (!engine) return Promise.resolve(error(ErrorCode.value));
  return engine.evaluateFormulaAsyncValue(
    context,
    formula,
    baseRow ?? 0,
    baseColumn ?? 0,
  );
}
