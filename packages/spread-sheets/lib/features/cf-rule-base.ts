import { Style, Range } from '../primitives.ts';
import { Condition } from './conditions.ts';
import { RuleType } from './cf-enums.ts';
import { shiftRangeOnAxis } from './cf-range-shift.ts';
import { type JsonRecord, styleToJSON } from '../serialization.ts';
import { rangesFromJSON, styleOrUndefined } from './cf-range-json.ts';

/**
 * Base state and predicate evaluation shared by conditional formatting rules.
 * Concrete rule classes add operands or visual settings; register them on a worksheet collection.
 */
export class ConditionRuleBase {
  protected ruleTypeValue: number;
  protected styleValue?: Style;
  protected rangesValue: Range[];
  protected priorityValue?: number;
  protected stopValue = false;
  protected conditionValue?: Condition;
  protected priorityExplicit = false;
  constructor(ruleType: number, style?: Style, ranges?: Range[]) {
    this.ruleTypeValue = Number(ruleType);
    this.styleValue = style;
    this.rangesValue = ranges ? ranges.map((range) => new Range(range.row, range.col, range.rowCount, range.colCount)) : [];
  }
  ruleType(value?: number): number | this {
    if (value === undefined) return this.ruleTypeValue;
    this.ruleTypeValue = value;
    return this;
  }
  style(value?: Style): Style | undefined | this {
    if (value === undefined) return this.styleValue;
    this.styleValue = value;
    return this;
  }
  /** Gets the stored range array or replaces it with copies of zero-based rectangles. */
  ranges(): Range[];
  ranges(value: Range[]): this;
  ranges(value?: Range[]): Range[] | this {
    if (value === undefined) return this.rangesValue;
    this.rangesValue = value.map((range) => new Range(range.row, range.col, range.rowCount, range.colCount));
    return this;
  }
  /** Ordering key (smaller values run first); explicitly assigning it marks the priority as set. */
  priority(value?: number): number | this {
    if (value === undefined) return this.priorityValue ?? 1;
    this.priorityValue = Number(value);
    this.priorityExplicit = true;
    return this;
  }
  _setPriority(value: number): void {
    this.priorityValue = value;
  }
  /** @internal Forget the explicit-priority mark when a rule is (re)inserted. */
  _resetPriorityExplicit(): void {
    this.priorityExplicit = false;
  }
  _priority(): number {
    return this.priorityValue ?? 1;
  }
  /** Partial: the collection currently stops at a flagged rule even when its predicate did not match. */
  stopIfTrue(value?: boolean): boolean | this {
    if (value === undefined) return this.stopValue;
    this.stopValue = !!value;
    return this;
  }
  condition(value?: Condition): Condition | undefined | this {
    if (value === undefined) return this.conditionValue;
    this.conditionValue = value;
    return this;
  }
  /** Returns the attached condition, or a new empty relation condition when none is attached. */
  createCondition(): Condition {
    return this.conditionValue ?? new Condition(0, {});
  }
  /** Tests zero-based coordinates; a range with row -1 currently matches all cells. */
  contains(row: number, column: number): boolean {
    return this.rangesValue.some(
      (range) =>
        range.row === -1 ||
        (row >= range.row && row < range.row + range.rowCount && column >= range.col && column < range.col + range.colCount),
    );
  }
  /** Tests overlap with a zero-based rectangle of the specified row and column counts. */
  intersects(row: number, column: number, rowCount: number, columnCount: number): boolean {
    return this.rangesValue.some((range) => range.intersect(row, column, rowCount, columnCount));
  }
  isScaleRule(): boolean {
    return (
      this.ruleTypeValue === RuleType.twoScaleRule ||
      this.ruleTypeValue === RuleType.threeScaleRule ||
      this.ruleTypeValue === RuleType.dataBarRule ||
      this.ruleTypeValue === RuleType.iconSetRule
    );
  }
  getExpected(): Style | undefined {
    return this.styleValue;
  }
  /** Returns the matching style (or an empty Style) if the condition succeeds, otherwise null. */
  evaluate(evaluator: unknown, baseRow: number, baseColumn: number, actual: unknown): Style | null {
    if (!this.conditionValue) return null;
    return this.conditionValue.evaluate(evaluator, baseRow, baseColumn, actual) ? (this.styleValue ?? new Style()) : null;
  }
  /** Clears condition, stop flag and explicit priority without removing style or ranges. */
  reset(): void {
    this.conditionValue = undefined;
    this.stopValue = false;
    this.priorityValue = undefined;
    this.priorityExplicit = false;
  }
  _shiftRanges(axis: 'row' | 'col', index: number, amount: number, remove: boolean): void {
    this.rangesValue = this.rangesValue
      .map((range) => shiftRangeOnAxis(range, axis, index, amount, remove))
      .filter((range): range is Range => range !== null);
  }
  /** Partial: base serialization contains the rule kind and style only; subclasses write additional fields. */
  toJSON(): JsonRecord {
    // TASK 134 (battery 5 `*.json`): the trial writes `ruleType`, then `style`. `priority`
    // and `stopIfTrue` come AFTER the rule-specific keys, right before `ranges` (probe
    // `stopIfTrue`: `{ruleType,style,type,rank,priority,stopIfTrue,ranges}`), so each concrete
    // rule class places them with `writePriorityStop` in its own `toJSON`.
    const result: JsonRecord = { ruleType: this.ruleTypeValue };
    if (this.styleValue) result.style = styleToJSON(this.styleValue);
    return result;
  }
  /** Writes `priority` (only when it left its implicit 1) and `stopIfTrue` in trial order. */
  protected writePriorityStop(result: JsonRecord): void {
    if (this.priorityValue !== undefined && this.priorityValue !== 1) result.priority = this._priority();
    if (this.stopValue) result.stopIfTrue = true;
  }
  readJSON(json: JsonRecord): void {
    if (json.priority !== undefined) {
      this.priorityValue = Number(json.priority);
      this.priorityExplicit = true;
    }
    if (json.stopIfTrue !== undefined) this.stopValue = !!json.stopIfTrue;
    if (json.ranges !== undefined) this.rangesValue = rangesFromJSON(json.ranges);
    if (json.style !== undefined) this.styleValue = styleOrUndefined(json.style);
  }
}
