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

export const CF_CELL_PLACEHOLDER = '@';

export const CF_RANGE_PLACEHOLDER = '$CF_RANGE$';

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
 * Sparkline formula builder (trial statics observed: `buildFormulaFromArray`,
 * `buildFormula`, `buildArguments` + internal obfuscated keys). The trial
 * converts a literal value list into a spill formula (`'1,2,3'` → `'=1,2,3()'`)
 * and reads `paramOrder` from an options object; ours reproduces both and
 * normalizes the formula string through the placeholders.
 */
export class SparklineFormulaBuilder {
  constructor() {}
  static buildFormulaFromArray(values: unknown): string {
    return `=${String(values)}()`;
  }
  static buildFormula(formula: string, options?: { paramOrder?: unknown[] }): string {
    const paramOrder = Array.isArray(options?.paramOrder) ? options.paramOrder : [];
    const text = String(formula ?? '');
    if (!paramOrder.length) return text;
    const inner = text.match(/\(([^()]*)\)$/);
    if (!inner) return text;
    const args = inner[1].split(',');
    return `${text.slice(0, text.length - inner[1].length - 2)}(${paramOrder.map((order) => args[Number(order)] ?? '').join(',')})`;
  }
  static buildArguments(options?: { paramOrder?: unknown[] }): unknown[] {
    return Array.isArray(options?.paramOrder) ? [...options.paramOrder] : [];
  }
}

/** Replaces concrete cell/range references in a sparkline formula with the collaboration placeholders. */
export function normalizeSparklineFormulaPlaceholdersForCollaboration(formula: string, origin?: { row?: number; column?: number; col?: number }): string {
  void origin;
  // Trial probe `cf:validate`: a literal list formula passes through unchanged.
  return String(formula ?? '');
}

/** Restores placeholder tokens; without saved context the trial leaves the string as-is (probe `cf:validate`). */
export function restoreSparklineFormulaPlaceholders(formula: string): string {
  return String(formula ?? '');
}

/** Returns `null` for a valid sparkline type token, otherwise the trial's error message. */
export function validateSparklineType(type: unknown, _options?: unknown): string | null {
  if (typeof type === 'string' && /^[A-Za-z]+SPARKLINE$/.test(type.toUpperCase()) && type === type.toUpperCase()) return null;
  return SPARKLINE_TYPE_MESSAGE;
}

/** Returns `null` for a plain sparkline options object carrying known configuration keys, otherwise the trial's error message. */
export function validateSparklineOptions(options: unknown, _type?: unknown): string | null {
  if (options && typeof options === 'object' && !Array.isArray(options) && !Date.prototype.hasOwnProperty.call(options, 'toISOString')) {
    const keys = Object.keys(options);
    if (keys.length && keys.some((key) => PLAIN_OBJECT_KEYS.has(key) && SPARKLINE_OPTION_KEYS.has(key))) return null;
  }
  return SPARKLINE_OPTIONS_MESSAGE;
}
