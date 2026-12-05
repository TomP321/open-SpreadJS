/* ------------------------------------------------------------------------
 * Trial-exposed sparkline/collaboration helpers (TASK 44, probe `cf:extras`,
 * `cf:sf-*`, `cf:validate-valid`). These are runtime members of the trial
 * core (the sparkline members are not declared in the public d.ts):
 * - `DateExConditionExpectType` (values observed from the trial enum),
 * - the formula placeholders `CF_CELL_PLACEHOLDER` / `CF_RANGE_PLACEHOLDER`,
 * - `SparklineFormulaBuilder` and the sparkline validation/normalization
 *   helpers. The trial internals behind them cannot be fully mapped
 *   black-box; ours reproduce every observed input/output pair and record
 *   the remaining semantics in docs/STATUS.md.
 * ---------------------------------------------------------------------- */

/** Segnaposto dei riferimenti a cella usato nei metadati delle formule sparkline. */
export const CF_CELL_PLACEHOLDER = '@';

/** Segnaposto dei riferimenti a intervallo usato nei metadati delle formule sparkline. */
export const CF_RANGE_PLACEHOLDER = '$CF_RANGE$';

/** Identifica un periodo di calendario o una componente della data per le condizioni sulle date estese. */
export enum DateExConditionExpectType {
  dateOccurring = 0,
  yearOccurring = 1,
  quarterOccurring = 2,
  monthOccurring = 3,
  weekOccurring = 4,
  dayOccurring = 5,
  yearToDate = 6,
}

export const SPARKLINE_TYPE_MESSAGE =
  'Sparkline rule requires a valid sparkline type (e.g., "PIESPARKLINE", "LINESPARKLINE", "AREASPARKLINE")';

export const SPARKLINE_OPTIONS_MESSAGE =
  'Sparkline rule options must be a plain object containing sparkline configuration';

export const SPARKLINE_OPTION_KEYS = new Set([
  'type',
  'setting',
  'dataRange',
  'theme',
  'highPoint',
  'lowPoint',
  'firstPoint',
  'lastPoint',
  'negativePoints',
  'markers',
  'displayEmptyCellsAs',
  'line',
  'markersline',
  'weightLine',
  'color',
  'max',
  'min',
  'start',
  'end',
  'points',
]);

export const PLAIN_OBJECT_KEYS = new Set([
  'type',
  'setting',
  'dataRange',
  'theme',
  'highPoint',
  'lowPoint',
  'firstPoint',
  'lastPoint',
  'negativePoints',
  'markers',
  'displayEmptyCellsAs',
]);

/**
 * Utility per le espressioni sparkline e l’ordinamento degli argomenti in base alle opzioni.
 * @remarks Parziale: il riordino degli argomenti supporta solo una lista finale separata da virgole,
 * senza l’analisi generale delle formule annidate.
 */
export class SparklineFormulaBuilder {
  constructor() {}
  /** Racchiude il valore convertito in stringa, ad esempio [1, 2] diventa "=1,2()". */
  static buildFormulaFromArray(values: unknown): string {
    return `=${String(values)}()`;
  }
  /** Riordina la lista finale degli argomenti usando gli indici di paramOrder, a partire da 0. */
  static buildFormula(
    formula: string,
    options?: { paramOrder?: unknown[] },
  ): string {
    const paramOrder = Array.isArray(options?.paramOrder)
      ? options.paramOrder
      : [];
    const text = String(formula ?? '');
    if (!paramOrder.length) return text;
    const inner = text.match(/\(([^()]*)\)$/);
    if (!inner) return text;
    const args = inner[1].split(',');
    return `${text.slice(0, text.length - inner[1].length - 2)}(${paramOrder.map((order) => args[Number(order)] ?? '').join(',')})`;
  }
  /** Restituisce una copia superficiale di paramOrder o un array vuoto. */
  static buildArguments(options?: { paramOrder?: unknown[] }): unknown[] {
    return Array.isArray(options?.paramOrder) ? [...options.paramOrder] : [];
  }
}

/**
 * @remarks Non implementato: restituisce la stringa invariata (origin viene ignorato).
 * @param {string} formula - Formula da normalizzare.
 * @param {{row?: number, column?: number, col?: number}} [origin] - Coordinate di origine, attualmente ignorate.
 * @returns {string} - Formula invariata.
 */
export function normalizeSparklineFormulaPlaceholdersForCollaboration(
  formula: string,
  origin?: { row?: number; column?: number; col?: number },
): string {
  void origin;
  // Trial probe `cf:validate`: a literal list formula passes through unchanged.
  return String(formula ?? '');
}

/**
 * @remarks Non implementato: restituisce la stringa invariata, senza espandere i segnaposto.
 * @param {string} formula - Formula con eventuali segnaposto.
 * @returns {string} - Formula invariata.
 */
export function restoreSparklineFormulaPlaceholders(formula: string): string {
  return String(formula ?? '');
}

/**
 * Accetta identificativi alfabetici maiuscoli che terminano in SPARKLINE; non verifica il registro dei tipi supportati.
 * @param {unknown} type - Identificativo da verificare.
 * @param {unknown} [_options] - Opzioni, attualmente ignorate.
 * @returns {string | null} - null se valido, altrimenti un messaggio di errore.
 */
export function validateSparklineType(
  type: unknown,
  _options?: unknown,
): string | null {
  if (
    typeof type === 'string' &&
    /^[A-Za-z]+SPARKLINE$/.test(type.toUpperCase()) &&
    type === type.toUpperCase()
  )
    return null;
  return SPARKLINE_TYPE_MESSAGE;
}

/**
 * Verifica che sia un oggetto non array con almeno una chiave riconosciuta; non valida i valori né le opzioni specifiche del tipo.
 * @param {unknown} options - Opzioni da verificare.
 * @param {unknown} [_type] - Tipo di sparkline, attualmente ignorato.
 * @returns {string | null} - null se valido, altrimenti un messaggio di errore.
 */
export function validateSparklineOptions(
  options: unknown,
  _type?: unknown,
): string | null {
  if (
    options &&
    typeof options === 'object' &&
    !Array.isArray(options) &&
    !Date.prototype.hasOwnProperty.call(options, 'toISOString')
  ) {
    const keys = Object.keys(options);
    if (
      keys.length &&
      keys.some(
        (key) => PLAIN_OBJECT_KEYS.has(key) && SPARKLINE_OPTION_KEYS.has(key),
      )
    )
      return null;
  }
  return SPARKLINE_OPTIONS_MESSAGE;
}
