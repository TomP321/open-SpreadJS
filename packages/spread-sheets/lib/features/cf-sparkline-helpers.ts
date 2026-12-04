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

/** Cell reference placeholder token used in sparkline formula metadata. */
export const CF_CELL_PLACEHOLDER = '@';

/** Range reference placeholder token used in sparkline formula metadata. */
export const CF_RANGE_PLACEHOLDER = '$CF_RANGE$';

/** Identifies a calendar period or date component for extended date conditions. */
export enum DateExConditionExpectType {
  dateOccurring = 0,
  yearOccurring = 1,
  quarterOccurring = 2,
  monthOccurring = 3,
  weekOccurring = 4,
  dayOccurring = 5,
  yearToDate = 6,
}

export const SPARKLINE_TYPE_MESSAGE = 'Sparkline rule requires a valid sparkline type (e.g., "PIESPARKLINE", "LINESPARKLINE", "AREASPARKLINE")';

export const SPARKLINE_OPTIONS_MESSAGE = 'Sparkline rule options must be a plain object containing sparkline configuration';

export const SPARKLINE_OPTION_KEYS = new Set([
  'type', 'setting', 'dataRange', 'theme', 'highPoint', 'lowPoint', 'firstPoint', 'lastPoint',
  'negativePoints', 'markers', 'displayEmptyCellsAs', 'line', 'markersline', 'weightLine', 'color',
  'max', 'min', 'start', 'end', 'points',
]);

export const PLAIN_OBJECT_KEYS = new Set(['type', 'setting', 'dataRange', 'theme', 'highPoint', 'lowPoint', 'firstPoint', 'lastPoint', 'negativePoints', 'markers', 'displayEmptyCellsAs']);

/**
 * String helpers for sparkline expressions and option argument ordering.
 * @remarks Partial: argument reordering supports only a flat comma-separated
 * final argument list, not general nested formula parsing.
 */
export class SparklineFormulaBuilder {
  constructor() {}
  /** Wraps the stringified input, e.g. [1, 2] becomes "=1,2()". */
  static buildFormulaFromArray(values: unknown): string {
    return `=${String(values)}()`;
  }
  /** Reorders the final argument list by zero-based paramOrder indices. */
  static buildFormula(formula: string, options?: { paramOrder?: unknown[] }): string {
    const paramOrder = Array.isArray(options?.paramOrder) ? options.paramOrder : [];
    const text = String(formula ?? '');
    if (!paramOrder.length) return text;
    const inner = text.match(/\(([^()]*)\)$/);
    if (!inner) return text;
    const args = inner[1].split(',');
    return `${text.slice(0, text.length - inner[1].length - 2)}(${paramOrder.map((order) => args[Number(order)] ?? '').join(',')})`;
  }
  /** Returns a shallow copy of paramOrder, or an empty array. */
  static buildArguments(options?: { paramOrder?: unknown[] }): unknown[] {
    return Array.isArray(options?.paramOrder) ? [...options.paramOrder] : [];
  }
}

/** @remarks Not implemented: returns the input string unchanged (origin is ignored). */
export function normalizeSparklineFormulaPlaceholdersForCollaboration(formula: string, origin?: { row?: number; column?: number; col?: number }): string {
  void origin;
  // Trial probe `cf:validate`: a literal list formula passes through unchanged.
  return String(formula ?? '');
}

/** @remarks Not implemented: returns the string unchanged, without expanding placeholder tokens. */
export function restoreSparklineFormulaPlaceholders(formula: string): string {
  return String(formula ?? '');
}

/** Accepts uppercase alphabetic tokens ending in SPARKLINE; does not check a supported-type registry. Returns null or an error string. */
export function validateSparklineType(type: unknown, _options?: unknown): string | null {
  if (typeof type === 'string' && /^[A-Za-z]+SPARKLINE$/.test(type.toUpperCase()) && type === type.toUpperCase()) return null;
  return SPARKLINE_TYPE_MESSAGE;
}

/** Checks for a non-array object with at least one recognized key; does not validate its values or type-specific options. Returns null or an error string. */
export function validateSparklineOptions(options: unknown, _type?: unknown): string | null {
  if (options && typeof options === 'object' && !Array.isArray(options) && !Date.prototype.hasOwnProperty.call(options, 'toISOString')) {
    const keys = Object.keys(options);
    if (keys.length && keys.some((key) => PLAIN_OBJECT_KEYS.has(key) && SPARKLINE_OPTION_KEYS.has(key))) return null;
  }
  return SPARKLINE_OPTIONS_MESSAGE;
}
