/**
 * Conditional formatting rules: cell-value, text, formula, date, top/bottom,
 * unique/duplicate, average, two-/three-colour scales, data bars and icon sets.
 */
import { asRecord } from '../object-access.ts';
import { conditionalVisualFor } from './cf-visual.ts';
import { ConditionRuleBase, RuleType } from './cf-base.ts';
import { Range, Style } from '../primitives.ts';
import { transferRules } from './cf-transfer.ts';
import { NormalConditionRule } from './cf-normal-rule.ts';
import { ScaleRule } from './cf-scale-rule.ts';
import { DataBarRule } from './cf-data-bar-rule.ts';
import { IconSetRule } from './cf-icon-set-rule.ts';
import { StateRule } from './cf-state-rule.ts';
import { SparklineRule } from './cf-sparkline-rule.ts';
import { conditionalStyleFor } from './cf-style.ts';
import { type CFRuleVisual } from './cf-visual-types.ts';
import { type JsonRecord } from '../serialization.ts';
import { ruleFromJSON } from './cf-rule-json.ts';

export { Condition, ConditionRuleBase } from './cf-base.ts';
export { NormalConditionRule } from './cf-normal-rule.ts';
export { ScaleValue } from './cf-scale-value.ts';
export { ScaleRule } from './cf-scale-rule.ts';
export { DataBarRule } from './cf-data-bar-rule.ts';
export { IconCriterion } from './cf-icon-criterion.ts';
export { IconSetRule } from './cf-icon-set-rule.ts';
export { StateRule } from './cf-state-rule.ts';
export { SparklineRule } from './cf-sparkline-rule.ts';
export type { CFRuleVisual } from './cf-visual-types.ts';
export { ruleFromJSON } from './cf-rule-json.ts';
export { CF_CELL_PLACEHOLDER, CF_RANGE_PLACEHOLDER, DateExConditionExpectType, SparklineFormulaBuilder, normalizeSparklineFormulaPlaceholdersForCollaboration, restoreSparklineFormulaPlaceholders, validateSparklineType, validateSparklineOptions } from './cf-sparkline-helpers.ts';

/**
 * Worksheet-owned collection of conditional formatting rules. Add rules to
 * the collection to include them in cell styling and visual evaluation.
 * @example
 * const style = new GC.Spread.Sheets.Style();
 * style.backColor = 'yellow';
 * sheet.conditionalFormats.addCellValueRule(
 *   GC.Spread.Sheets.ConditionalFormatting.ComparisonOperators.greaterThan,
 *   10, undefined, style, [new GC.Spread.Sheets.Range(0, 0, 5, 1)]);
 */
export class ConditionalFormats {
  private rules: ConditionRuleBase[] = [];
  _xlsxImported = false;
  constructor(private sheet: unknown) {}
  private assignPriority(rule: ConditionRuleBase): void {
    for (const existing of this.rules) existing._setPriority(existing._priority() + 1);
    rule._setPriority(1);
    rule._resetPriorityExplicit();
  }
  /** Invalidates the sheet-level formatter cache (rules may carry formatters). */
  private _epochBump(): void {
    // The sheet is typed unknown at the public constructor boundary; the epoch is an internal field.
    const sheet = this.sheet as { _formatterEpoch?: number };
    sheet._formatterEpoch = (sheet._formatterEpoch ?? 0) + 1;
  }
  /** Appends the rule, assigns priority 1, bumps existing priorities and invalidates the layout. */
  addRule(rule: ConditionRuleBase): ConditionRuleBase {
    this.assignPriority(rule);
    this.rules.push(rule);
    this._epochBump();
    // Sheet is unknown at the public constructor boundary; this is its optional layout hook.
    (this.sheet as { invalidateLayout?: () => void }).invalidateLayout?.();
    return rule;
  }
  /**
   * TASK 136 / 136b (battery keys copyTo-cf-dv, ui-rich-copy, ui-cross-sheet-paste, official probes
   * `.probe/t136/batt4-official.json` and `.probe/t136b/probe1.mjs` P3-P6): `copyTo`/`moveTo`
   * transfer conditional formats only with the `CopyToOptions.conditionalFormat` bit (style/value
   * only leaves every rule where it is). The transfer duplicates every rule PORTION that intersects
   * the source block, shifted to the target; the duplicate is inserted as a NEW rule (priority 1 —
   * bumps all others +1), a portion already covered by the rule's own ranges is skipped, and on a
   * move the source portions are cut out of the original rule (subtractRange keeps the trial's
   * remainder order; a rule left without ranges is dropped and only the shifted copy remains).
   */
  _transferRules(from: Range, deltaR: number, deltaC: number, move: boolean, into?: ConditionalFormats): void {
    transferRules.call(this, from, deltaR, deltaC, move, into);
  }
  addCellValueRule(
    comparisonOperator: number,
    value1: unknown,
    value2: unknown,
    style: Style,
    ranges: Range[],
  ): ConditionRuleBase {
    return this.addRule(
      new NormalConditionRule(RuleType.cellValueRule, ranges, style, comparisonOperator, value1, value2),
    );
  }
  addSpecificTextRule(comparisonOperator: number, text: string, style: Style, ranges: Range[]): ConditionRuleBase {
    return this.addRule(new NormalConditionRule(RuleType.specificTextRule, ranges, style, comparisonOperator, undefined, undefined, text));
  }
  /** Accepts a formula with or without its leading equals sign; relative references use the first range as origin. */
  addFormulaRule(formula: string, style: Style, ranges: Range[]): ConditionRuleBase {
    const normalized = formula.startsWith('=') ? formula.slice(1) : formula;
    const rule = new NormalConditionRule(RuleType.formulaRule, ranges, style, undefined, undefined, undefined, '', normalized);
    this.addRule(rule);
    return rule;
  }
  /** Partial: week and quarter windows are not supported by the collection date matcher. */
  addDateOccurringRule(type: number, style: Style, ranges: Range[]): ConditionRuleBase {
    return this.addRule(new NormalConditionRule(RuleType.dateOccurringRule, ranges, style, undefined, undefined, undefined, '', '', type));
  }
  /** Rank is a count, or a percentage of numeric cells when isPercent is true. Ties may match beyond that count. */
  addTop10Rule(type: number, rank: number, style: Style, ranges: Range[], isPercent?: boolean): ConditionRuleBase {
    const rule = new NormalConditionRule(RuleType.top10Rule, ranges, style, undefined, undefined, undefined, '', '', type, rank, isPercent);
    this.addRule(rule);
    return rule;
  }
  addUniqueRule(style: Style, ranges: Range[]): ConditionRuleBase {
    return this.addRule(new NormalConditionRule(RuleType.uniqueRule, ranges, style));
  }
  addDuplicateRule(style: Style, ranges: Range[]): ConditionRuleBase {
    return this.addRule(new NormalConditionRule(RuleType.duplicateRule, ranges, style));
  }
  /** Compares finite numeric values against the range mean and population standard deviation. */
  addAverageRule(type: number, style: Style, ranges: Range[]): ConditionRuleBase {
    return this.addRule(new NormalConditionRule(RuleType.averageRule, ranges, style, undefined, undefined, undefined, '', '', type));
  }
  add2ScaleRule(
    minType: number,
    minValue: number,
    minColor: string,
    maxType: number,
    maxValue: number,
    maxColor: string,
    ranges: Range[],
  ): ConditionRuleBase {
    return this.addRule(new ScaleRule(RuleType.twoScaleRule, minType, minValue, minColor, undefined, undefined, undefined, maxType, maxValue, maxColor, ranges));
  }
  add3ScaleRule(
    minType: number,
    minValue: number,
    minColor: string,
    midType: number,
    midValue: number,
    midColor: string,
    maxType: number,
    maxValue: number,
    maxColor: string,
    ranges: Range[],
  ): ConditionRuleBase {
    return this.addRule(new ScaleRule(RuleType.threeScaleRule, minType, minValue, minColor, midType, midValue, midColor, maxType, maxValue, maxColor, ranges));
  }
  addDataBarRule(
    minType: number,
    minValue: number,
    maxType: number,
    maxValue: number,
    color: string,
    ranges: Range[],
  ): ConditionRuleBase {
    return this.addRule(new DataBarRule(minType, minValue, maxType, maxValue, color, ranges));
  }
  /** Uses the last array argument as the ranges; an intermediate legacy argument is ignored. */
  addIconSetRule(iconSetType: number | string, ...args: unknown[]): ConditionRuleBase {
    // TASK 115 (official trial probe): the reference accepts the documented
    // `(iconSetType, ranges)` pair AND the older `(iconSetType, filterConditionType, ranges)`
    // call shape used in many samples — the LAST array argument is the ranges either way,
    // and string icon-set names (`'3TrafficLights1'`) are stored verbatim. It never throws.
    const ranges = args.filter((arg): arg is Range[] => Array.isArray(arg)).pop();
    return this.addRule(new IconSetRule(iconSetType, ranges ?? []));
  }
  /** Partial: stores state metadata and only the first style of an array; state-driven styling is not implemented here. */
  addRowStateRule(state: number, style: Style | Style[], ranges: Range[]): ConditionRuleBase {
    const rule = new StateRule(RuleType.rowStateRule, Array.isArray(style) ? style[0] : style, ranges);
    rule.stateValue = state;
    return this.addRule(rule);
  }
  /** Partial: stores state metadata and only the first style of an array; state-driven styling is not implemented here. */
  addColumnStateRule(state: number, style: Style | Style[], ranges: Range[]): ConditionRuleBase {
    const rule = new StateRule(RuleType.columnStateRule, Array.isArray(style) ? style[0] : style, ranges);
    rule.stateValue = state;
    return this.addRule(rule);
  }
  /** Partial: registers sparkline configuration, but the conditional-format visual evaluator does not draw it. */
  addSparklineRule(type: number, options?: unknown, ranges?: Range[]): SparklineRule {
    // addRule returns the base type but this call supplies a SparklineRule; keep virtual dispatch.
    return this.addRule(new SparklineRule(type, options, ranges)) as SparklineRule;
  }
  /** Removes every rule and invalidates the sheet layout and formatter cache. */
  clearRule(): void {
    this.rules = [];
    this._epochBump();
    // Sheet is unknown at the public constructor boundary; this is its optional layout hook.
    (this.sheet as { invalidateLayout?: () => void }).invalidateLayout?.();
  }
  /** Tests registration by identity and containment at zero-based row and column indices. */
  containsRule(rule: ConditionRuleBase, row: number, column: number): boolean {
    return this.rules.includes(rule) && rule.contains(row, column);
  }
  count(): number {
    return this.rules.length;
  }
  _hasRules(): boolean { return this.rules.length > 0; }
  /** Reads a rule by zero-based insertion index, not priority; an out-of-range index returns undefined. */
  getRule(index: number): ConditionRuleBase {
    return this.rules[index]!;
  }
  /** Returns a shallow array copy, filtered by cell only when both zero-based coordinates are supplied. */
  getRules(row?: number, column?: number): ConditionRuleBase[] {
    if (row === undefined || column === undefined) return [...this.rules];
    return this.rules.filter((rule) => rule.contains(row, column));
  }
  /** Removes by identity and renumbers remaining priorities in insertion order. */
  removeRule(rule: ConditionRuleBase): void {
    const index = this.rules.indexOf(rule);
    if (index < 0) return;
    this.rules.splice(index, 1);
    this._epochBump();
    this.rules.forEach((item, i) => item._setPriority(i + 1));
    this._epochBump();
    // Sheet is unknown at the public constructor boundary; this is its optional layout hook.
    (this.sheet as { invalidateLayout?: () => void }).invalidateLayout?.();
  }
  /** Removes only rules whose every range lies inside the supplied zero-based rectangle; does not trim overlaps. */
  removeRuleByRange(row: number, column: number, rowCount: number, columnCount: number): void {
    const target = new Range(row, column, rowCount, columnCount);
    this.rules = this.rules.filter(
      (rule) => !rule.ranges().every((range) => target.containsRange(range)),
    );
    this.rules.forEach((item, i) => item._setPriority(i + 1));
    this._epochBump();
    // Sheet is unknown at the public constructor boundary; this is its optional layout hook.
    (this.sheet as { invalidateLayout?: () => void }).invalidateLayout?.();
  }
  /** Adjusts rule ranges after inserted/removed rows or columns. */
  _shift(axis: 'row' | 'col', index: number, amount: number, remove: boolean): void {
    for (const rule of this.rules) rule._shiftRanges(axis, index, amount, remove);
  }
  /** Applies matching normal rules in priority order. */
  styleFor(row: number, column: number, value: unknown): Style | null {
    return conditionalStyleFor.call(this, row, column, value);
  }
  /** Computes scale/data-bar/icon visuals for a cell. */
  _visualFor(row: number, column: number, value: unknown): CFRuleVisual | null {
    return conditionalVisualFor.call(this, row, column, value);
  }

  toJSON(): JsonRecord {
    if (!this.rules.length) return {};
    return { rules: this.rules.map((rule) => rule.toJSON()) };
  }
  /** Replaces all rules; state and sparkline rule kinds currently restore as base rules. */
  fromJSON(data: unknown): void {
    // Restore consumes the supplied rule record without introducing new input validation.
    const json = asRecord(data);
    this.rules = [];
    const rules: unknown[] = Array.isArray(json.rules) ? json.rules : [];
    for (const raw of rules) {
      // The rules array contains serialized rule records; preserve raw field access.
      const rule = ruleFromJSON(asRecord(raw));
      if (rule) this.rules.push(rule);
    }
    this._epochBump();
  }
}
