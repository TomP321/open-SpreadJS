import { ConditionRuleBase, RuleType, Condition } from './cf-base.ts';
import { Range, Style } from '../primitives.ts';
import { normalRuleOperator, normalRuleType, normalRuleRank, normalRuleValue1, normalRuleValue2, normalRuleFormula } from './cf-normal-operands.ts';
import { createNormalCondition } from './cf-normal-condition.ts';
import { CFType } from './cf-enums.ts';
import { type JsonRecord } from '../serialization.ts';
import { writeNormalRuleJSON } from './cf-normal-json-write.ts';
import { readNormalRuleJSON } from './cf-normal-json-read.ts';

/**
 * Predicate-based formatting rule for cell values, text, formulas and range statistics.
 * Prefer the corresponding add*Rule method on the sheet to register it.
 */
export class NormalConditionRule extends ConditionRuleBase {
  operatorValue?: number;
  // TASK 115: the trial's `text()` getter reports null when unset (probe: imported cellIs rule),
  // not an empty string.
  textValue: string | null = null;
  formulaValue = '';
  typeValue = 0;
  rankValue = 1;
  percentValue?: boolean;
  percentSpecified = false;
  value1Value: unknown = null;
  value2Value: unknown = null;
  // TASK 134 (battery 5): the trial distinguishes "never given" from "given an empty string".
  value1Specified = true;
  value2Specified = true;
  /** TASK 149b: set by the Designer's CF rule dialog when it commits the rule — the official
   *  dialog path serializes an EMPTY operand as the bare `""` (probe ex/cf-greater val-empty),
   *  where the public API quotes it to `"=\"\""` (TASK 134/149b probes). Default false = API. */
  dialogEmptyOperand = false;
  constructor(
    ruleType: number,
    ranges?: Range[],
    style?: Style,
    operator?: number,
    value1?: unknown,
    value2?: unknown,
    text?: string,
    formula?: string,
    type?: number,
    rank?: number,
    isPercent?: boolean,
  ) {
    super(ruleType, style, ranges);
    this.operatorValue = operator;
    this.value1Value = value1;
    this.value2Value = value2;
    this.value1Specified = value1 !== undefined;
    this.value2Specified = value2 !== undefined;
    this.textValue = text ?? null;
    this.formulaValue = formula ?? '';
    this.typeValue = type ?? 0;
    this.rankValue = rank ?? 1;
    this.percentValue = isPercent;
    this.percentSpecified = isPercent !== undefined;
    this.conditionValue = this.createCondition();
  }
  /**
   * TASK 46: the documented usage builds a rule with the accessors after an empty
   * constructor (`new NormalConditionRule(); rule.ruleType(...); rule.operator(...);
   * rule.value1(...)`), so every condition-relevant setter re-derives the condition
   * from the values the rule holds at that moment.
   */
  private syncCondition(): void {
    this.conditionValue = this.createCondition();
  }
  /** Reads the comparison code, or null when unused; setting it rebuilds the condition. */
  operator(value?: number): number | this {
    if (value === undefined) return this.trialOperator() as number; // the trial answers null when no operator was set (contract: number)
    this.operatorValue = value;
    this.syncCondition();
    return this;
  }
  /**
   * TASK 134 (battery 5 `*.get`): the trial reports the cell-value comparison `equal`/`notEqual`
   * as null (they are the implicit default of the stored condition), and rules that carry no
   * operator at all (formula/top10/duplicate/unique/average/date) also answer null.
   */
  private trialOperator(): number | null {
    return normalRuleOperator.call(this);
  }
  /** Battery 5: `type()`/`rank()` answer null on rules that do not carry them (not 0/1 defaults). */
  private trialType(): number | null {
    return normalRuleType.call(this);
  }
  private trialRank(): number | null {
    return normalRuleRank.call(this);
  }
  private trialValue1(): unknown {
    return normalRuleValue1.call(this);
  }
  private trialValue2(): unknown {
    return normalRuleValue2.call(this);
  }
  private trialFormula(): unknown {
    return normalRuleFormula.call(this);
  }
  /** Only specific-text rules return a stored text operand; other kinds return null. */
  text(value?: string): string | null | this {
    // TASK 134 battery 5 (`top10.get`, `avg.get`, `date1.get`, `formula1.get`, battery 5b):
    // the trial answers `null` for `text()` on every rule kind except the specific-text rule.
    if (value === undefined) return this.ruleTypeValue === RuleType.specificTextRule ? this.textValue ?? null : null;
    this.textValue = value;
    this.syncCondition();
    return this;
  }
  /** Sets the expression with a string. The numeric two-index form currently stores the indices as operands. */
  formula(formulaOrBaseRow?: string | number, baseColumn?: number): unknown {
    if (typeof formulaOrBaseRow === 'number') {
      this.value1Value = formulaOrBaseRow;
      this.value1Specified = true;
      this.value2Value = baseColumn ?? 0;
      this.value2Specified = true;
      this.syncCondition();
      return this;
    }
    if (formulaOrBaseRow === undefined) return this.trialFormula();
    this.formulaValue = formulaOrBaseRow;
    this.syncCondition();
    return this;
  }
  /** Date window, ranking direction or average comparison code; null for unrelated rule kinds. */
  type(value?: number): number | this {
    // Compatibility getters return null for unused operands despite the published number signature.
    if (value === undefined) return this.trialType() as number;
    this.typeValue = value;
    this.syncCondition();
    return this;
  }
  /** Top/bottom count or percentage, or null for unrelated rule types. */
  rank(value?: number): number | this {
    // Compatibility getters return null for unused operands despite the published number signature.
    if (value === undefined) return this.trialRank() as number;
    this.rankValue = value;
    this.syncCondition();
    return this;
  }
  /** Selects percentage rather than count ranking; returns undefined when never specified. */
  isPercent(value?: boolean): boolean | this {
    // Unspecified percent stays undefined at runtime despite the published boolean signature.
    if (value === undefined) return this.percentValue as boolean;
    this.percentValue = !!value;
    return this;
  }
  /** Reads the encoded first operand; supplying two numeric coordinates stores both coordinates as operands. */
  value1(valueOrBaseRow?: unknown, baseColumn?: number): unknown {
    if (typeof valueOrBaseRow === 'number' && baseColumn !== undefined) {
      this.value1Value = valueOrBaseRow;
      this.value2Value = baseColumn;
      this.syncCondition();
      return this;
    }
    if (valueOrBaseRow === undefined) return this.trialValue1();
    this.value1Value = valueOrBaseRow;
    this.value1Specified = true;
    this.syncCondition();
    return this;
  }
  /** Reads the encoded second operand (may mirror the first); the two-coordinate form stores both as operands. */
  value2(valueOrBaseRow?: unknown, baseColumn?: number): unknown {
    if (typeof valueOrBaseRow === 'number' && baseColumn !== undefined) {
      this.value1Value = valueOrBaseRow;
      this.value2Value = baseColumn;
      this.syncCondition();
      return this;
    }
    if (valueOrBaseRow === undefined) return this.trialValue2();
    this.value2Value = valueOrBaseRow;
    this.value2Specified = true;
    this.syncCondition();
    return this;
  }
  override createCondition(): Condition {
    return createNormalCondition.call(this);
  }
  /** Evaluates a cell relative to the first range for formulas; ranking and average comparisons need the collection. */
  override evaluate(evaluator: unknown, baseRow: number, baseColumn: number, actual: unknown): Style | null {
    if (this.ruleTypeValue === RuleType.formulaRule) {
      const range = this.rangesValue[0];
      // Evaluator is unknown in the public API; formula rules call the sheet hooks structurally.
      const sheet = evaluator as { getParent?: () => { _calcEngine?: () => { translateFormula?: (text: string, rows: number, columns: number) => string } } } | undefined;
      const engine = sheet?.getParent?.()._calcEngine?.();
      const rowOffset = range ? baseRow - range.row : 0, columnOffset = range ? baseColumn - range.col : 0;
      const text = engine?.translateFormula?.(this.formulaValue, rowOffset, columnOffset) ?? this.formulaValue;
      const condition = new Condition(CFType.formulaCondition, { formula: text });
      return condition.evaluate(evaluator, baseRow, baseColumn, actual) ? (this.styleValue ?? new Style()) : null;
    }
    if (this.ruleTypeValue === RuleType.top10Rule || this.ruleTypeValue === RuleType.averageRule) {
      return null;
    }
    return super.evaluate(evaluator, baseRow, baseColumn, actual);
  }
  override reset(): void {
    super.reset();
    this.conditionValue = this.createCondition();
  }
  override toJSON(): JsonRecord {
    const result = super.toJSON();
    return writeNormalRuleJSON.call(this, result);
  }
  override readJSON(json: JsonRecord): void {
    super.readJSON(json);
    readNormalRuleJSON.call(this, json);
  }
}
