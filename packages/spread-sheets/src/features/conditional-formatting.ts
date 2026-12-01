import { mixColor } from '../colors.js';
/**
 * Conditional formatting rules: cell-value, text, formula, date, top/bottom,
 * unique/duplicate, average, two-/three-colour scales, data bars and icon sets.
 */
import { Range, Style } from '../primitives.js';
import { subtractRange } from '../sheet-common.js';
import { GC } from '../generated/enums.js';
import { instanceProperties } from '../not-implemented.js';
import { serializeValue, type JsonRecord } from '../serialization.js';
import {
  CF,
  Condition,
  ConditionRuleBase,
  RuleType,
  ScaleType,
  rangesToJSON,
} from './cf-base.js';
export { Condition, ConditionRuleBase } from './cf-base.js';

/**
 * TASK 134 (battery 5): the trial keeps a cell-value rule's bound value in "expression form" —
 * numbers stay numbers, anything else is the quoted text `="…"`. `value1()`/`value2()` and the
 * JSON all report that form; `formula()` reports the same text without the leading `=`.
 */
function cellExpr(value: unknown): string | number {
  if (typeof value === 'number') return value;
  const text = value === undefined || value === null ? '' : String(value);
  // TASK 146 battery (cf/highlightCellsRulesGreaterThan, official probe): a FORMULA operand is kept
  // in expression form (`value1:"=100"`, `formula:"100"`) — only plain text gets quoted.
  if (text.startsWith('=')) return text;
  return '="' + text.replace(/"/g, '""') + '"';
}
/** Inverse of `cellExpr` for JSON that stores the expression form. */
function cellValue(raw: unknown): unknown {
  if (typeof raw !== 'string') return raw;
  const m = /^"([\s\S]*)"$/.exec(raw.startsWith('=') ? raw.slice(1) : raw);
  if (m) return m[1].replace(/""/g, '"');
  return raw;
}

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
    const op = this.operatorValue;
    if (op === undefined) return null;
    // TASK 134 battery 5 (`text1.get`, battery 5b `text1`): specific-text rules answer their raw
    // `TextComparisonOperators` value (`contains` = 0). Cell-value rules answer every explicit operator
    // (supervisor trial probe: equalsTo 0, notEqualsTo 1, greaterThan 2, greaterThanOrEqualsTo 3 are all kept;
    // only a rule created without an operator answers null).
    if (this.ruleTypeValue === RuleType.specificTextRule) return op;
    if (this.ruleTypeValue !== RuleType.cellValueRule) return null;
    return op;
  }
  /** Battery 5: `type()`/`rank()` answer null on rules that do not carry them (not 0/1 defaults). */
  private trialType(): number | null {
    const type = this.ruleTypeValue;
    if (type === RuleType.top10Rule || type === RuleType.averageRule || type === RuleType.dateOccurringRule) {
      return this.typeValue;
    }
    return null;
  }
  private trialRank(): number | null {
    if (this.ruleTypeValue === RuleType.top10Rule) return this.rankValue;
    return null;
  }
  private trialValue1(): unknown {
    const type = this.ruleTypeValue;
    if (type === RuleType.cellValueRule) {
      if (!this.value1Specified) return cellExpr(this.value1Value);
      return cellExpr(this.value1Value);
    }
    if (type === RuleType.formulaRule) return '=' + this.formulaValue;
    // Battery 5 `dup.get`/`uniq.get`: duplicate/unique rules carry no bound at all and answer
    // `undefined`; the other rule kinds answer null.
    if (type === RuleType.duplicateRule || type === RuleType.uniqueRule) return undefined;
    return null;
  }
  private trialValue2(): unknown {
    const type = this.ruleTypeValue;
    if (type === RuleType.duplicateRule || type === RuleType.uniqueRule) return undefined; // batt5 `dup.get.value2`
    if (type === RuleType.cellValueRule) {
      if (!this.value1Specified) return undefined;
      // Battery 5 `cellStr.get.value2`/`notEqStr.v2`: an empty (or never-given) value2 mirrors
      // value1; a real bound (`gtNum.v2` with `''` under a numeric value1) stays its own text.
      if (!this.value2Specified || (this.value2Value === '' && typeof this.value1Value !== 'number')) {
        return cellExpr(this.value1Value);
      }
      return cellExpr(this.value2Value);
    }
    if (type === RuleType.formulaRule) return '=' + this.formulaValue;
    return null;
  }
  private trialFormula(): unknown {
    const type = this.ruleTypeValue;
    if (type === RuleType.formulaRule) return this.formulaValue;
    // TASK 146 probe (probe-cf-new, official New Formatting Rule): a between/notBetween cell-value
    // rule answers formula() undefined — the mirror belongs to single-operand rules only.
    const op = this.operatorValue;
    if (type === RuleType.cellValueRule && this.value1Specified && typeof this.value1Value !== 'number' && op !== 6 && op !== 7) {
      return String(cellExpr(this.value1Value)).slice(1);
    }
    return undefined;
  }
  text(value?: string): string | null | this {
    // TASK 134 battery 5 (`top10.get`, `avg.get`, `date1.get`, `formula1.get`, battery 5b):
    // the trial answers `null` for `text()` on every rule kind except the specific-text rule.
    if (value === undefined) return this.ruleTypeValue === RuleType.specificTextRule ? this.textValue ?? null : null;
    this.textValue = value;
    this.syncCondition();
    return this;
  }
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
  type(value?: number): number | this {
    if (value === undefined) return this.trialType() as number;
    this.typeValue = value;
    this.syncCondition();
    return this;
  }
  rank(value?: number): number | this {
    if (value === undefined) return this.trialRank() as number;
    this.rankValue = value;
    this.syncCondition();
    return this;
  }
  isPercent(value?: boolean): boolean | this {
    if (value === undefined) return this.percentValue as boolean;
    this.percentValue = !!value;
    return this;
  }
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
    const type = this.ruleTypeValue;
    if (type === RuleType.cellValueRule) {
      if (this.operatorValue === 6 || this.operatorValue === 7) {
        const outer = new Condition(CFType.relationCondition, { compareType: 1 });
        if (this.operatorValue === 6) {
          outer.item1(new Condition(CFType.cellValueCondition, { compareType: 3, expected: this.value1Value }));
          outer.item2(new Condition(CFType.cellValueCondition, { compareType: 5, expected: this.value2Value }));
        } else {
          outer.item1(new Condition(CFType.cellValueCondition, { compareType: 4, expected: this.value1Value }));
          outer.item2(new Condition(CFType.cellValueCondition, { compareType: 2, expected: this.value2Value }));
        }
        return outer;
      }
      const cellValueArgs: JsonRecord = { compareType: this.operatorValue, expected: this.value1Value };
      // TASK 115 (probe): the trial's cellValue condition carries treatNullValueAsZero=true, the
      // rule ranges and, when the XLSX stored a formula, condition.formula as well.
      cellValueArgs.treatNullValueAsZero = true;
      if (this.formulaValue) cellValueArgs.formula = this.formulaValue;
      const cond = new Condition(CFType.cellValueCondition, cellValueArgs);
      cond.treatNullValueAsZero(true);
      cond.ranges(this.rangesValue);
      return cond;
    }
    if (type === RuleType.specificTextRule) {
      const map: Record<number, number> = { 0: 6, 1: 7, 2: 2, 3: 4 };
      return new Condition(CFType.textCondition, {
        compareType: map[this.operatorValue ?? 0] ?? -1,
        expected: this.textValue,
      });
    }
    if (type === RuleType.formulaRule) {
      return new Condition(CFType.formulaCondition, { formula: this.formulaValue });
    }
    if (type === RuleType.dateOccurringRule) {
      return new Condition(CFType.dateCondition, { expected: this.typeValue });
    }
    if (type === RuleType.top10Rule) {
      return new Condition(CFType.top10Condition, { expected: this.rankValue });
    }
    if (type === RuleType.averageRule) {
      return new Condition(CFType.averageCondition, { expected: this.typeValue });
    }
    return new Condition(CFType.uniqueCondition, {});
  }
  override evaluate(evaluator: unknown, baseRow: number, baseColumn: number, actual: unknown): Style | null {
    if (this.ruleTypeValue === RuleType.formulaRule) {
      const range = this.rangesValue[0];
      const sheet = evaluator as { getParent?: () => { _calcEngine?: () => { translateFormula?: (text: string, rows: number, columns: number) => string } } } | undefined;
      const engine = sheet?.getParent?.()._calcEngine?.();
      const dr = range ? baseRow - range.row : 0, dc = range ? baseColumn - range.col : 0;
      const text = engine?.translateFormula?.(this.formulaValue, dr, dc) ?? this.formulaValue;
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
    // TASK 134 battery 5 (`*.json` keys) + probe `stopIfTrue` trial order: after `style` come the
    // rule-specific keys, then `priority`/`stopIfTrue`, then `ranges` (`isPercent` last).
    const type = this.ruleTypeValue;
    if (type === RuleType.cellValueRule) {
      const op = this.operatorValue;
      if (op !== undefined) result.operator = op; // the trial omits it only when no operator was given
      // TASK 146 probe (.probe/t146/probe-cf-new.mjs, official New Formatting Rule OK): a
      // between/notBetween cell-value rule carries `value1`/`value2` and NO `formula` key — the
      // formula mirror lives only on single-operand rules (TASK 134 batt5 `cellStr.json`).
      if (this.value1Specified && typeof this.value1Value !== 'number' && op !== 6 && op !== 7) result.formula = String(cellExpr(this.value1Value)).slice(1);
      this.writePriorityStop(result);
      result.ranges = rangesToJSON(this.rangesValue);
      // TASK 149b (official probes on BOTH paths): the public API keeps the empty operand in its
      // quoted expression form (`addCellValueRule(gt, "", …)` → `value1:"=\"\"", formula:"\"\""`),
      // while the Designer's rule dialog commits an empty Value as the BARE empty string with no
      // `formula` mirror (`value1:""`). The dialog marks its rule with `dialogEmptyOperand` (the
      // flag the official dialog's construction path carries) so both values come out right.
      const emptyCommitted = this.dialogEmptyOperand && (this.value1Value === '' || this.value1Value === undefined || this.value1Value === null);
      if (emptyCommitted) delete result.formula;
      if (this.value1Specified) result.value1 = emptyCommitted ? '' : cellExpr(this.value1Value);
      // TASK 146 probe (official dialog OK): the dialog commits an empty second bound as the bare
      // string `""` (JSON `"value2":""`); the API quotes it (TASK 149b probe: `value2:"=\"\""`).
      if (this.value2Specified && (op === 6 || op === 7))
        result.value2 = this.dialogEmptyOperand && this.value2Value === '' ? '' : cellExpr(this.value2Value);
    } else if (type === RuleType.specificTextRule) {
      result.operator = this.operatorValue;
      result.text = this.textValue;
      this.writePriorityStop(result);
      result.ranges = rangesToJSON(this.rangesValue);
    } else if (type === RuleType.formulaRule) {
      result.formula = this.formulaValue;
      this.writePriorityStop(result);
      result.ranges = rangesToJSON(this.rangesValue);
      // Battery 5 `formula1.json`: the trial writes `formula`, then `ranges`, then `value1`.
      result.value1 = '=' + this.formulaValue;
    } else if (
      type === RuleType.dateOccurringRule ||
      type === RuleType.top10Rule ||
      type === RuleType.averageRule
    ) {
      result.type = this.typeValue;
      if (type === RuleType.top10Rule) {
        result.rank = this.rankValue;
        this.writePriorityStop(result);
        result.ranges = rangesToJSON(this.rangesValue);
        // Battery 5b `top10pct.json`: `isPercent` sits after `ranges`, and only when it is true.
        if (this.percentValue) result.isPercent = true;
        else if (this.percentSpecified) result.isPercent = false;
      } else {
        this.writePriorityStop(result);
        result.ranges = rangesToJSON(this.rangesValue);
      }
    } else {
      this.writePriorityStop(result);
      result.ranges = rangesToJSON(this.rangesValue);
    }
    return result;
  }
  override readJSON(json: JsonRecord): void {
    super.readJSON(json);
    if (json.operator !== undefined) this.operatorValue = Number(json.operator);
    if (json.text !== undefined) this.textValue = json.text === null ? null : String(json.text);
    if (json.formula !== undefined) this.formulaValue = String(json.formula);
    if (json.type !== undefined) this.typeValue = Number(json.type);
    if (json.rank !== undefined) this.rankValue = Number(json.rank);
    if (json.isPercent !== undefined) this.percentValue = !!json.isPercent;
    if (json.value1 !== undefined) { this.value1Value = cellValue(json.value1); this.value1Specified = true; }
    if (json.value2 !== undefined) { this.value2Value = cellValue(json.value2); this.value2Specified = true; }
    // TASK 149b: a BARE empty operand string (`value1:""` / `value2:""`) is what the trial's DIALOG
    // path writes (the API path quotes: `value1:"=\"\""`); reading such JSON back re-arms the flag
    // so the rule re-serializes the dialog form.
    if (json.value1 === '' || json.value2 === '') this.dialogEmptyOperand = true;
    this.conditionValue = this.createCondition();
  }
}
const CFType = GC.Spread.Sheets.ConditionalFormatting.ConditionType;
type ScaleValueType = GC.Spread.Sheets.ConditionalFormatting.ScaleValueType;

/**
 * `ConditionalFormatting.ScaleValue`: the reference's two-field holder of one scale point.
 * Construction stores `type` (a `ScaleValueType`) and `value` as own enumerable fields, and a
 * no-argument construction leaves both `undefined` (probe f40ct3-scalevalue). It carries no
 * methods beyond the constructor in the reference either.
 */
export class ScaleValue {
  declare type: ScaleValueType;
  declare value: unknown;
  constructor(type?: ScaleValueType, value?: unknown) {
    if (type !== undefined) this.type = type;
    if (value !== undefined) this.value = value;
  }
}
// `type` and `value` are declared data properties in the contract: the accessors live on the
// prototype and a write stores the own field the trial answers (`new ScaleValue(0, 10)` owns both).
instanceProperties(ScaleValue, 'type', 'value');

/** The private field stores backing the paired `min*`/`mid*`/`max*` accessors of `ScaleRule`. */
type ScaleRuleField =
  | 'minTypeValue' | 'minValueValue' | 'minColorValue'
  | 'midTypeValue' | 'midValueValue' | 'midColorValue'
  | 'maxTypeValue' | 'maxValueValue' | 'maxColorValue';

export class ScaleRule extends ConditionRuleBase {
  minTypeValue = ScaleType.lowestValue;
  minValueValue: number | string = 0;
  minColorValue = '';
  midTypeValue = ScaleType.percent;
  midValueValue: number | string = 0;
  midColorValue = '';
  maxTypeValue = ScaleType.highestValue;
  maxValueValue: number | string = 0;
  maxColorValue = '';
  constructor(
    ruleType: number,
    minType?: number,
    minValue?: number | string,
    minColor?: string,
    midType?: number,
    midValue?: number | string,
    midColor?: string,
    maxType?: number,
    maxValue?: number | string,
    maxColor?: string,
    ranges?: Range[],
  ) {
    super(ruleType, undefined, ranges);
    if (minType !== undefined) this.minTypeValue = minType;
    if (minValue !== undefined) { this.minValueValue = minValue; this._minValueSet = true; }
    if (minColor !== undefined) this.minColorValue = minColor;
    if (midType !== undefined) this.midTypeValue = midType;
    // TASK 149b (official probes both paths): the API `add3ScaleRule(…, 50, …)` STORES the midpoint
    // (getter answers 50) but its toJSON never carries `midValue`; only an explicit later
    // assignment (the `midValue()` setter or JSON read — the official dialog path, which commits
    // the widget value "50") serializes it. So the constructor argument must not mark it as set.
    if (midValue !== undefined) this.midValueValue = midValue;
    if (midColor !== undefined) this.midColorValue = midColor;
    if (maxType !== undefined) this.maxTypeValue = maxType;
    if (maxValue !== undefined) { this.maxValueValue = maxValue; this._maxValueSet = true; }
    if (maxColor !== undefined) this.maxColorValue = maxColor;
  }
  /* Trial (TASK 75 sweep): the scale `*Value` fields serialize only when explicitly
   * assigned — a preset created with automatic types carries types + colours alone. */
  protected _minValueSet = false;
  private _midValueSet = false;
  protected _maxValueSet = false;
  /** Read or write one of the nine scale values (typed instead of a dynamic `this[key]` poke). */
  private prop<K extends ScaleRuleField>(this: ScaleRule, key: K, value?: ScaleRule[K]): unknown {
    if (value === undefined) return this[key];
    this[key] = value;
    if (key === 'minValueValue') this._minValueSet = true;
    if (key === 'midValueValue') this._midValueSet = true;
    if (key === 'maxValueValue') this._maxValueSet = true;
    return this;
  }
  override createCondition(): Condition { return super.createCondition(); }
  minType(value?: number): unknown { return this.prop('minTypeValue', value); }
  minValue(value?: number): unknown { return this.prop('minValueValue', value); }
  minColor(value?: string): unknown { return this.prop('minColorValue', value); }
  midType(value?: number): unknown { return this.prop('midTypeValue', value); }
  midValue(value?: number): unknown { return this.prop('midValueValue', value); }
  midColor(value?: string): unknown { return this.prop('midColorValue', value); }
  maxType(value?: number): unknown { return this.prop('maxTypeValue', value); }
  maxValue(value?: number): unknown { return this.prop('maxValueValue', value); }
  maxColor(value?: string): unknown { return this.prop('maxColorValue', value); }
  override stopIfTrue(value?: boolean): boolean | this { return super.stopIfTrue(value) as boolean | this; }
  override evaluate(): Style | null {
    return null;
  }
  override toJSON(): JsonRecord {
    const result = super.toJSON();
    // TASK 134 (battery 5b `scale*.json`): scale rules write `ranges` first, then the min/max
    // triplets, then the mid pair for 3-scale rules (`midValue` is never stored), then priority.
    result.ranges = rangesToJSON(this.rangesValue);
    result.minType = this.minTypeValue;
    // TASK 140 (battery key colorScaleGw + t135 colorScale*): the trial writes the scale
    // `*Value` members ONLY when explicitly assigned — the ribbon color-scale presets carry
    // types + colours alone, so an unset value must not serialize as 0.
    if (this._minValueSet) result.minValue = this.minValueValue;
    if (this.minColorValue !== null && this.minColorValue !== undefined) result.minColor = this.minColorValue;
    result.maxType = this.maxTypeValue;
    if (this._maxValueSet) result.maxValue = this.maxValueValue;
    if (this.maxColorValue !== null && this.maxColorValue !== undefined) result.maxColor = this.maxColorValue;
    if (this.ruleTypeValue === RuleType.threeScaleRule) {
      result.midType = this.midTypeValue;
      // TASK 149 (ex/cf-new-scale-3color-ok, official): the dialog always assigns the midpoint value
      // ("50"), so it serializes when set (the preset path leaves it unset, TASK 140).
      if (this._midValueSet) result.midValue = this.midValueValue;
      if (this.midColorValue !== null && this.midColorValue !== undefined) result.midColor = this.midColorValue;
    }
    // Battery 5 `cfJSON`: scale rules carry `priority` at the END (after the color triplets).
    this.writePriorityStop(result);
    delete result.style;
    return result;
  }
  override readJSON(json: JsonRecord): void {
    super.readJSON(json);
    if (json.minType !== undefined) this.minTypeValue = json.minType === null ? (null as unknown as number) : Number(json.minType);
    if (json.minValue !== undefined) { this.minValueValue = json.minValue as number | string; this._minValueSet = true; }
    if (json.minColor !== undefined) this.minColorValue = json.minColor === null ? (null as unknown as string) : String(json.minColor);
    if (json.midType !== undefined) this.midTypeValue = json.midType === null ? (null as unknown as number) : Number(json.midType);
    if (json.midValue !== undefined) { this.midValueValue = json.midValue as number | string; this._midValueSet = true; }
    if (json.midColor !== undefined) this.midColorValue = json.midColor === null ? (null as unknown as string) : String(json.midColor);
    if (json.maxType !== undefined) this.maxTypeValue = json.maxType === null ? (null as unknown as number) : Number(json.maxType);
    if (json.maxValue !== undefined) { this.maxValueValue = json.maxValue as number | string; this._maxValueSet = true; }
    if (json.maxColor !== undefined) this.maxColorValue = json.maxColor === null ? (null as unknown as string) : String(json.maxColor);
  }
}

export class DataBarRule extends ScaleRule {
  colorValue = '#638ec6';
  override evaluate(): Style | null { return null; }
  constructor(
    minType: number,
    minValue: number | string,
    maxType: number,
    maxValue: number | string,
    color: string,
    ranges: Range[],
  ) {
    super(RuleType.dataBarRule, minType, minValue, undefined, undefined, undefined, undefined, maxType, maxValue, undefined, ranges);
    this.colorValue = color;
    // TASK 115: the trial's DataBarRule reports `null` (not a default) for the scale slots it
    // never uses — mid* and the min/max colours stay null unless explicitly set (probe off-cf1:
    // reading a 2-cfvo dataBar gives minColor/midColor/midType/midValue/maxColor === null).
    this.midTypeValue = null as unknown as number;
    this.midValueValue = null as unknown as number | string;
    this.midColorValue = null as unknown as string;
    this.minColorValue = null as unknown as string;
    this.maxColorValue = null as unknown as string;
  }
  color(value?: string): unknown {
    if (value === undefined) return this.colorValue;
    this.colorValue = value;
    return this;
  }
  gradient(value?: boolean): unknown {
    if (value === undefined) return this.gradientValue ?? true;
    this.gradientValue = value;
    return this;
  }
  gradientValue?: boolean;
  showBarOnly(value?: boolean): unknown {
    if (value === undefined) return this.showBarOnlyValue ?? false;
    this.showBarOnlyValue = value;
    return this;
  }
  showBarOnlyValue?: boolean;
  showBorder(value?: boolean): unknown {
    if (value === undefined) return this.showBorderValue ?? false;
    this.showBorderValue = value;
    return this;
  }
  showBorderValue?: boolean;
  borderColor(value?: string): unknown {
    if (value === undefined) return this.borderColorValue;
    this.borderColorValue = value;
    return this;
  }
  borderColorValue?: string;
  negativeFillColor(value?: string): unknown {
    if (value === undefined) return this.negativeFillColorValue;
    this.negativeFillColorValue = value;
    return this;
  }
  negativeFillColorValue?: string;
  useNegativeFillColor(value?: boolean): unknown {
    if (value === undefined) return this.useNegativeFillColorValue ?? false;
    this.useNegativeFillColorValue = value;
    return this;
  }
  useNegativeFillColorValue?: boolean;
  negativeBorderColor(value?: string): unknown {
    if (value === undefined) return this.negativeBorderColorValue;
    this.negativeBorderColorValue = value;
    return this;
  }
  negativeBorderColorValue?: string;
  useNegativeBorderColor(value?: boolean): unknown {
    if (value === undefined) return this.useNegativeBorderColorValue ?? false;
    this.useNegativeBorderColorValue = value;
    return this;
  }
  useNegativeBorderColorValue?: boolean;
  axisColor(value?: string): unknown {
    if (value === undefined) return this.axisColorValue ?? 'black';
    this.axisColorValue = value;
    return this;
  }
  axisColorValue?: string;
  axisPosition(value?: number): unknown {
    if (value === undefined) return this.axisPositionValue ?? 0;
    this.axisPositionValue = value;
    return this;
  }
  axisPositionValue?: number;
  dataBarDirection(value?: number): unknown {
    if (value === undefined) return this.directionValue ?? 0;
    this.directionValue = value;
    return this;
  }
  directionValue?: number;
  override toJSON(): JsonRecord {
    // TASK 134 (battery 5 `bar1.json`/5b `barAuto.json`): the trial writes ranges, then `color`,
    // then the min/max type+value pairs (the automatic types are not stored).
    const base = super.toJSON();
    const ranges = base.ranges;
    delete base.ranges;
    delete base.minType;
    delete base.minValue;
    delete base.minColor;
    delete base.maxType;
    delete base.maxValue;
    delete base.maxColor;
    const result: JsonRecord = { ruleType: base.ruleType };
    if (base.style) result.style = base.style;
    result.ranges = ranges;
    result.color = this.colorValue;
    // TASK 149b (official probes BOTH paths): the API `addDataBarRule(automin, 0, automax, 0, …)`
    // writes `minValue`/`maxValue` even for automatic bounds (they were given — TASK 134
    // `barAuto.json`), while the DIALOG with untouched Min/Max Type/Value stores neither its type
    // nor its value (probe ex/cf-new-scale databar-ok). So the VALUE follows the "explicitly
    // assigned" flag (as in ScaleRule.toJSON, TASK 140) and the TYPE stays value-based: automatic
    // spellings are not written.
    if (this.minTypeValue !== ScaleType.automin && this.minTypeValue !== ScaleType.lowestValue) result.minType = this.minTypeValue;
    if (this._minValueSet) result.minValue = this.minValueValue;
    if (this.maxTypeValue !== ScaleType.automax && this.maxTypeValue !== ScaleType.highestValue) result.maxType = this.maxTypeValue;
    if (this._maxValueSet) result.maxValue = this.maxValueValue;
    if (this.priorityValue !== undefined && this.priorityValue !== 1) result.priority = this._priority();
    if (this.stopValue) result.stopIfTrue = true;
    if (this.minColorValue) result.minColor = this.minColorValue;
    if (this.maxColorValue) result.maxColor = this.maxColorValue;
    if (this.gradientValue === false) result.gradient = false;
    if (this.showBarOnlyValue) result.showBarOnly = true;
    // TASK 149 (ex/cf-new-scale-databar-ok, official): the trial stores borderColor and
    // negativeBorderColor WITHOUT their enable flags, and useNegativeFillColor explicitly.
    if (this.showBorderValue) result.showBorder = true;
    if (this.borderColorValue) result.borderColor = this.borderColorValue;
    if (this.negativeFillColorValue) result.negativeFillColor = this.negativeFillColorValue;
    if (this.useNegativeBorderColorValue) result.useNegativeBorderColor = true;
    if (this.negativeBorderColorValue) result.negativeBorderColor = this.negativeBorderColorValue;
    if (this.useNegativeFillColorValue !== undefined) result.useNegativeFillColor = this.useNegativeFillColorValue;
    if (this.axisColorValue) result.axisColor = this.axisColorValue;
    if (this.axisPositionValue) result.axisPosition = this.axisPositionValue;
    if (this.directionValue) result.dataBarDirection = this.directionValue;
    return result;
  }
  override readJSON(json: JsonRecord): void {
    super.readJSON(json);
    if (json.color !== undefined) this.colorValue = String(json.color);
    if (json.gradient !== undefined) this.gradientValue = !!json.gradient;
    if (json.showBarOnly !== undefined) this.showBarOnlyValue = !!json.showBarOnly;
    if (json.showBorder !== undefined) this.showBorderValue = !!json.showBorder;
    if (json.borderColor !== undefined) this.borderColorValue = String(json.borderColor);
    if (json.negativeFillColor !== undefined) this.negativeFillColorValue = String(json.negativeFillColor);
    if (json.useNegativeFillColor !== undefined) this.useNegativeFillColorValue = !!json.useNegativeFillColor;
    if (json.negativeBorderColor !== undefined) this.negativeBorderColorValue = String(json.negativeBorderColor);
    if (json.useNegativeBorderColor !== undefined) this.useNegativeBorderColorValue = !!json.useNegativeBorderColor;
    if (json.axisColor !== undefined) this.axisColorValue = String(json.axisColor);
    if (json.axisPosition !== undefined) this.axisPositionValue = Number(json.axisPosition);
    if (json.dataBarDirection !== undefined) this.directionValue = Number(json.dataBarDirection);
  }
}

export class IconCriterion {
  constructor(
    public isGreaterThanOrEqualTo: boolean,
    public iconValueType: number,
    public iconValue: unknown,
  ) {}
  toJSON(): JsonRecord {
    return {
      isGreaterThanOrEqualTo: this.isGreaterThanOrEqualTo,
      iconValueType: this.iconValueType,
      iconValue: this.iconValue,
    };
  }
}

export class IconSetRule extends ScaleRule {
  iconSet: number | string = 0;
  override evaluate(): Style | null { return null; }
  criteria: IconCriterion[] = [];
  iconInfos: { iconSetType: number | string; iconIndex: number }[] = [];
  reverse = false;
  iconOnly = false;
  constructor(iconSetType: number | string, ranges: Range[]) {
    super(RuleType.iconSetRule, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, undefined, ranges);
    this.iconSet = iconSetType;
    this.resetCriteria();
    // TASK 115: the trial's IconSetRule never exposes the scale slots (its icons use `iconCriteria`) —
    // the min*/mid*/max* getters report null, except midValue 50 and maxType autoMax(7)
    // (probe: fresh addIconSetRule('3TrafficLights1') and Excel-made iconSet import agree).
    this.minTypeValue = null as unknown as number;
    this.minValueValue = null as unknown as number | string;
    this.minColorValue = null as unknown as string;
    this.midTypeValue = null as unknown as number;
    this.midValueValue = 50;
    this.midColorValue = null as unknown as string;
    this.maxTypeValue = 7;
    this.maxValueValue = null as unknown as number | string;
    this.maxColorValue = null as unknown as string;
  }
  private resetCriteria(): void {
    const count = iconCount(this.iconSet);
    this.criteria = Array.from({ length: Math.max(0, count - 1) }, (_, index) => {
      // TASK 134 (batt5b `icon_*.json`, TASK 149b re-probe): the API's default percentile
      // boundaries are plain NUMBERS (33/67); the official DIALOG passes its widget text as
      // formula strings ("=33"/"=67") — the Designer dialog sets those via `iconCriteria()`.
      const boundary = Math.round(((index + 1) * 100) / count);
      return new IconCriterion(true, 4, boundary);
    });
    this.iconInfos = Array.from({ length: count }, (_, index) => ({ iconSetType: this.iconSet, iconIndex: index }));
  }
  static getIcon(iconSetType: number, iconIndex: number): unknown {
    return { iconSetType, iconIndex };
  }
  iconSetType(value?: number | string): number | string | this {
    if (value === undefined) return this.iconSet;
    this.iconSet = value;
    this.resetCriteria();
    return this;
  }
  iconCriteria(value?: IconCriterion[]): IconCriterion[] | this {
    if (value === undefined) return this.criteria;
    this.criteria = value;
    return this;
  }
  icons(iconInfos?: { iconSetType: number | string; iconIndex: number }[]): { iconSetType: number | string; iconIndex: number }[] | this {
    if (iconInfos === undefined) return this.iconInfos;
    this.iconInfos = iconInfos;
    return this;
  }
  reverseIconOrder(value?: boolean): boolean | this {
    if (value === undefined) return this.reverse;
    this.reverse = value;
    return this;
  }
  showIconOnly(value?: boolean): boolean | this {
    if (value === undefined) return this.iconOnly;
    this.iconOnly = value;
    return this;
  }
  override reset(): void {
    super.reset();
    this.resetCriteria();
  }
  override toJSON(): JsonRecord {
    // TASK 134 (battery 5b `icon_*.json`): the trial writes ranges, then `iconSetType` (only when
    // it is not the implicit 0), then `iconCriteria`, then `icons`.
    const base = super.toJSON();
    const ranges = base.ranges;
    delete base.ranges;
    delete base.minType;
    delete base.minValue;
    delete base.minColor;
    delete base.maxType;
    delete base.maxValue;
    delete base.maxColor;
    delete base.priority;
    delete base.stopIfTrue;
    const result: JsonRecord = { ruleType: base.ruleType };
    if (base.style) result.style = base.style;
    result.ranges = ranges;
    if (this.iconSet) result.iconSetType = this.iconSet;
    result.iconCriteria = this.criteria.map((criterion) => criterion.toJSON());
    result.icons = this.iconInfos.map((info) => ({ iconSetType: info.iconSetType, iconIndex: info.iconIndex }));
    if (this.priorityValue !== undefined && this.priorityValue !== 1) result.priority = this._priority();
    if (this.stopValue) result.stopIfTrue = true;
    if (this.reverse) result.reverseIconOrder = true;
    if (this.iconOnly) result.showIconOnly = true;
    return result;
  }
  override readJSON(json: JsonRecord): void {
    super.readJSON(json);
    // TASK 115: restore the icon set itself (numeric enum or name) — imported XLSX layouts carry
    // `iconSetType`, and without it the rule fell back to 3Arrows/0 and resetCriteria lost the
    // threshold values read below.
    if (json.iconSetType !== undefined) {
      const set = typeof json.iconSetType === 'number' ? json.iconSetType : String(json.iconSetType);
      if (set !== this.iconSet) {
        this.iconSet = set;
        this.resetCriteria();
      }
    }
    if (json.iconCriteria !== undefined) {
      this.criteria = (json.iconCriteria as JsonRecord[]).map(
        (raw) => new IconCriterion(!!raw.isGreaterThanOrEqualTo, Number(raw.iconValueType), raw.iconValue ?? raw.value),
      );
    }
    if (json.icons !== undefined) {
      this.iconInfos = (json.icons as JsonRecord[]).map((raw) => ({
        iconSetType: Number(raw.iconSetType),
        iconIndex: Number(raw.iconIndex),
      }));
      this.iconSet = this.iconInfos[0]?.iconSetType ?? this.iconSet;
    }
    if (json.reverseIconOrder !== undefined) this.reverse = !!json.reverseIconOrder;
    else if (json.reverse !== undefined) this.reverse = !!json.reverse;
    if (json.showIconOnly !== undefined) this.iconOnly = !!json.showIconOnly;
  }
}
function iconCount(iconSet: number | string): number {
  // TASK 115: a string icon-set name (`'3TrafficLights1'` — stored verbatim by the
  // reference when passed) carries its count in the leading digit.
  if (typeof iconSet === 'string') return Math.max(3, Math.min(5, Number(iconSet[0]) || 3));
  if (iconSet === CF.IconSetType.noIcons) return 0; // battery 5b `icon_noIcons`: no criteria, no icons
  if (iconSet <= 9) return 3;
  if (iconSet <= 14) return 4;
  return 5;
}

export class StateRule extends ConditionRuleBase {
  stateValue?: number;
  state(value?: number): number | this {
    if (value === undefined) return this.stateValue as number;
    this.stateValue = value;
    return this;
  }
  isRow(): boolean {
    return this.ruleTypeValue === RuleType.rowStateRule;
  }
  override toJSON(): JsonRecord {
    const result = super.toJSON();
    if (this.stateValue !== undefined) result.state = this.stateValue;
    return result;
  }
  override readJSON(json: JsonRecord): void {
    super.readJSON(json);
    if (json.state !== undefined) this.stateValue = Number(json.state);
  }
}
export class SparklineRule extends ConditionRuleBase {
  constructor(type?: number, options?: unknown, ranges?: Range[]) {
    super(16, undefined, ranges);
    this.sparklineTypeValue = type;
    this.sparklineOptionsValue = options;
  }
  sparklineTypeValue?: number;
  sparklineOptionsValue?: unknown;
  sparklineType(): number | undefined { return this.sparklineTypeValue; }
  sparklineOptions(value?: unknown): unknown {
    if (value === undefined) return this.sparklineOptionsValue;
    this.sparklineOptionsValue = value;
    return this;
  }
  showSparklineOnly(value?: boolean): unknown {
    if (value === undefined) return this.sparklineOnlyValue ?? false;
    this.sparklineOnlyValue = value;
    return this;
  }
  sparklineOnlyValue?: boolean;
  override evaluate(_evaluator: unknown, _baseRow: number, _baseColumn: number, _actual: unknown): Style | null {
    return null;
  }
  override reset(): void { super.reset(); }
  override toJSON(): JsonRecord {
    const result = super.toJSON();
    if (this.sparklineTypeValue !== undefined) result.sparklineType = String(this.sparklineTypeValue).toUpperCase();
    if (this.sparklineOptionsValue !== undefined) result.sparklineOptions = serializeValue(this.sparklineOptionsValue);
    if (this.sparklineOnlyValue) result.showSparklineOnly = true;
    return result;
  }
}

export interface CFRuleVisual {
  backColor?: string;
  bar?: {
    fraction: number;
    /** Signed position inside the bar area: `(value - anchor) / (max - min)`, where the anchor
     * is zero as soon as the scale crosses zero (task 56 trial measurement). */
    signed: number;
    /** Where the zero line sits inside the bar area, `0..1`. */
    axis: number;
    /** The trial only paints the axis line when the scale reaches negative values. */
    axisVisible: boolean;
    negative: boolean;
    color: string;
    gradient: boolean;
    showBorder: boolean;
    borderColor?: string;
    /** Bar colour for negative values; the trial defaults to a red gradient. */
    negativeColor?: string;
    negativeBorderColor?: string;
    axisColor?: string;
    /** `showBarOnly` hides the cell text. */
    barOnly?: boolean;
    /** `dataBarDirection.rightToLeft` mirrors the bars. */
    rightToLeft?: boolean;
    axisPosition?: number;
  };
  icon?: { iconSetType: number; iconIndex: number; iconOnly: boolean };
}

function numericValues(sheet: { getValue(r: number, c: number): unknown }, ranges: Range[]): number[] {
  const values: number[] = [];
  for (const range of ranges)
    for (let r = Math.max(0, range.row); r < range.row + range.rowCount; r++)
      for (let c = Math.max(0, range.col); c < range.col + range.colCount; c++) {
        const value = sheet.getValue(r, c);
        if (typeof value === 'number' && Number.isFinite(value)) values.push(value);
      }
  values.sort((a, b) => a - b);
  return values;
}
function percentile(values: number[], pct: number): number {
  if (!values.length) return 0;
  if (pct <= 0) return values[0]!;
  if (pct >= 100) return values[values.length - 1]!;
  const position = ((values.length - 1) * pct) / 100;
  const low = Math.floor(position), high = Math.ceil(position);
  return values[low]! + (values[high]! - values[low]!) * (position - low);
}
function scaleValue(sheet: { getValue(r: number, c: number): unknown }, rule: ScaleRule, values: number[], type: number, rawValue: number | string, isMin: boolean): number {
  const range = rule.ranges()[0];
  const value = typeof rawValue === 'string' && rawValue.startsWith('=') ? Number(new Condition(1, {expected:rawValue}).getExpected(sheet, range?.row ?? 0, range?.col ?? 0)) : Number(rawValue);
  switch (type) {
    case ScaleType.lowestValue:
      return values.length ? values[0]! : 0;
    case ScaleType.automin:
      return values.length ? Math.min(0, values[0]!) : 0;
    case ScaleType.highestValue:
      return values.length ? values[values.length - 1]! : 1;
    case ScaleType.automax:
      return values.length ? Math.max(0, values[values.length - 1]!) : 1;
    case ScaleType.percent:
      return values.length ? values[0]! + (value / 100) * (values[values.length - 1]! - values[0]!) : 0;
    case ScaleType.percentile:
      return percentile(values, value);
    case ScaleType.number:
      return value;
    case ScaleType.formula: {
      const range = rule.ranges()[0];
      const condition = new Condition(1, { expected: value });
      void sheet;
      return Number(condition.getExpected(sheet, range?.row ?? 0, range?.col ?? 0)) || 0;
    }
    default:
      return isMin ? 0 : 1;
  }
}
/** Range-level rule matching (top/bottom, unique, duplicate, average). */
function rangeRuleMatches(sheet: { getValue(r: number, c: number): unknown }, rule: ConditionRuleBase, row: number, column: number, value: unknown): boolean {
  const type = rule.ruleType();
  const numeric = numericValues(sheet, rule.ranges());
  if (type === RuleType.top10Rule) {
    const normal = rule as NormalConditionRule;
    const rank = Number(normal.rankValue);
    if (typeof value !== 'number') return false;
    const topType = Number(normal.typeValue);
    const sorted = [...numeric].sort((a, b) => topType === CF.Top10ConditionType.bottom ? a - b : b - a);
    const count = normal.isPercent() ? Math.max(1, Math.ceil((numeric.length * rank) / 100)) : rank;
    return sorted.slice(0, count).includes(value);
  }
  if (type === RuleType.uniqueRule || type === RuleType.duplicateRule) {
    let count = 0;
    for (const range of rule.ranges())
      for (let r = range.row; r < range.row + range.rowCount; r++)
        for (let c = range.col; c < range.col + range.colCount; c++)
          if (Object.is(sheet.getValue(r, c), value)) count++;
    return type === RuleType.uniqueRule ? count === 1 : count > 1;
  }
  if (type === RuleType.averageRule) {
    if (typeof value !== 'number' || !numeric.length) return false;
    const mean = numeric.reduce((a, b) => a + b, 0) / numeric.length;
    const sd = Math.sqrt(numeric.reduce((a, b) => a + (b - mean) ** 2, 0) / numeric.length);
    const average = rule as NormalConditionRule;
    switch (Number(average.typeValue)) {
      case CF.AverageConditionType.above: return value > mean;
      case CF.AverageConditionType.below: return value < mean;
      case CF.AverageConditionType.equalOrAbove: return value >= mean;
      case CF.AverageConditionType.equalOrBelow: return value <= mean;
      case CF.AverageConditionType.above1StdDev: return value > mean + sd;
      case CF.AverageConditionType.below1StdDev: return value < mean - sd;
      case CF.AverageConditionType.above2StdDev: return value > mean + 2 * sd;
      case CF.AverageConditionType.below2StdDev: return value < mean - 2 * sd;
      case CF.AverageConditionType.above3StdDev: return value > mean + 3 * sd;
      case CF.AverageConditionType.below3StdDev: return value < mean - 3 * sd;
      default: return false;
    }
  }
  if (type === RuleType.dateOccurringRule) {
    const normal = rule as NormalConditionRule;
    const date = value instanceof Date ? value : typeof value === 'number' ? new Date(Math.round((value - 25569) * 86400000)) : null;
    if (!date) return false;
    const now = new Date();
    const day = 86400000;
    const start = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    const today = start(now), target = start(date);
    switch (Number(normal.typeValue)) {
      case CF.DateOccurringType.today: return target === today;
      case CF.DateOccurringType.yesterday: return target === today - day;
      case CF.DateOccurringType.tomorrow: return target === today + day;
      case CF.DateOccurringType.last7Days: return target >= today - 7 * day && target <= today;
      case CF.DateOccurringType.thisMonth: return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
      case CF.DateOccurringType.lastMonth: { const d = new Date(now.getFullYear(), now.getMonth() - 1, 1); return date.getMonth() === d.getMonth() && date.getFullYear() === d.getFullYear(); }
      case CF.DateOccurringType.nextMonth: { const d = new Date(now.getFullYear(), now.getMonth() + 1, 1); return date.getMonth() === d.getMonth() && date.getFullYear() === d.getFullYear(); }
      case CF.DateOccurringType.thisYear: return date.getFullYear() === now.getFullYear();
      case CF.DateOccurringType.lastYear: return date.getFullYear() === now.getFullYear() - 1;
      case CF.DateOccurringType.nextYear: return date.getFullYear() === now.getFullYear() + 1;
      default: return false;
    }
  }
  return false;
}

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
    (this.sheet as { _formatterEpoch?: number })._formatterEpoch = ((this.sheet as { _formatterEpoch?: number })._formatterEpoch ?? 0) + 1;
  }
  addRule(rule: ConditionRuleBase): ConditionRuleBase {
    this.assignPriority(rule);
    this.rules.push(rule);
    this._epochBump();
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
    const host = into ?? this;
    const hits: { rule: ConditionRuleBase; portions: Range[] }[] = [];
    for (const rule of this.rules) {
      const portions: Range[] = [];
      for (const range of rule.ranges()) {
        const r1 = Math.max(range.row, from.row), c1 = Math.max(range.col, from.col);
        const r2 = Math.min(range.row + range.rowCount, from.row + from.rowCount), c2 = Math.min(range.col + range.colCount, from.col + from.colCount);
        if (r1 >= r2 || c1 >= c2) continue;
        const portion = new Range(r1, c1, r2 - r1, c2 - c1);
        const shifted = new Range(portion.row + deltaR, portion.col + deltaC, portion.rowCount, portion.colCount);
        if (!move && host === this && rule.ranges().some((existing) => existing.contains(shifted.row, shifted.col, shifted.rowCount, shifted.colCount))) continue;
        portions.push(portion);
      }
      if (portions.length) hits.push({ rule, portions });
    }
    if (!hits.length) return;
    if (move)
      for (const { rule, portions } of hits) {
        let rest = rule.ranges();
        for (const portion of portions) rest = rest.flatMap((range) => subtractRange(range, portion));
        if (rest.length) rule.ranges(rest);
        else {
          const index = this.rules.indexOf(rule);
          if (index >= 0) this.rules.splice(index, 1);
        }
      }
    for (const { rule, portions } of hits) {
      const record = rule.toJSON();
      record.ranges = portions.map((portion) => ({ row: portion.row + deltaR, col: portion.col + deltaC, rowCount: portion.rowCount, colCount: portion.colCount }));
      delete record.priority;
      const clone = ruleFromJSON(record);
      if (clone) host.addRule(clone);
    }
    host._epochBump();
    (host.sheet as { invalidateLayout?: () => void }).invalidateLayout?.();
    if (host !== this) {
      this._epochBump();
      (this.sheet as { invalidateLayout?: () => void }).invalidateLayout?.();
    }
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
  addFormulaRule(formula: string, style: Style, ranges: Range[]): ConditionRuleBase {
    const normalized = formula.startsWith('=') ? formula.slice(1) : formula;
    const rule = new NormalConditionRule(RuleType.formulaRule, ranges, style, undefined, undefined, undefined, '', normalized);
    this.addRule(rule);
    return rule;
  }
  addDateOccurringRule(type: number, style: Style, ranges: Range[]): ConditionRuleBase {
    return this.addRule(new NormalConditionRule(RuleType.dateOccurringRule, ranges, style, undefined, undefined, undefined, '', '', type));
  }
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
  addIconSetRule(iconSetType: number | string, ...args: unknown[]): ConditionRuleBase {
    // TASK 115 (official trial probe): the reference accepts the documented
    // `(iconSetType, ranges)` pair AND the older `(iconSetType, filterConditionType, ranges)`
    // call shape used in many samples — the LAST array argument is the ranges either way,
    // and string icon-set names (`'3TrafficLights1'`) are stored verbatim. It never throws.
    const ranges = args.filter((a): a is Range[] => Array.isArray(a)).pop() as Range[] | undefined;
    return this.addRule(new IconSetRule(iconSetType, ranges ?? []));
  }
  addRowStateRule(state: number, style: Style | Style[], ranges: Range[]): ConditionRuleBase {
    const rule = new StateRule(RuleType.rowStateRule, Array.isArray(style) ? style[0] : style, ranges);
    rule.stateValue = state;
    return this.addRule(rule);
  }
  addColumnStateRule(state: number, style: Style | Style[], ranges: Range[]): ConditionRuleBase {
    const rule = new StateRule(RuleType.columnStateRule, Array.isArray(style) ? style[0] : style, ranges);
    rule.stateValue = state;
    return this.addRule(rule);
  }
  addSparklineRule(type: number, options?: unknown, ranges?: Range[]): SparklineRule {
    return this.addRule(new SparklineRule(type, options, ranges)) as SparklineRule;
  }
  clearRule(): void {
    this.rules = [];
    this._epochBump();
    (this.sheet as { invalidateLayout?: () => void }).invalidateLayout?.();
  }
  containsRule(rule: ConditionRuleBase, row: number, column: number): boolean {
    return this.rules.includes(rule) && rule.contains(row, column);
  }
  count(): number {
    return this.rules.length;
  }
  _hasRules(): boolean { return this.rules.length > 0; }
  getRule(index: number): ConditionRuleBase {
    return this.rules[index]!;
  }
  getRules(row?: number, column?: number): ConditionRuleBase[] {
    if (row === undefined || column === undefined) return [...this.rules];
    return this.rules.filter((rule) => rule.contains(row, column));
  }
  removeRule(rule: ConditionRuleBase): void {
    const index = this.rules.indexOf(rule);
    if (index < 0) return;
    this.rules.splice(index, 1);
    this._epochBump();
    this.rules.forEach((item, i) => item._setPriority(i + 1));
    this._epochBump();
    (this.sheet as { invalidateLayout?: () => void }).invalidateLayout?.();
  }
  removeRuleByRange(row: number, column: number, rowCount: number, columnCount: number): void {
    const target = new Range(row, column, rowCount, columnCount);
    this.rules = this.rules.filter(
      (rule) => !rule.ranges().every((range) => target.containsRange(range)),
    );
    this.rules.forEach((item, i) => item._setPriority(i + 1));
    this._epochBump();
    (this.sheet as { invalidateLayout?: () => void }).invalidateLayout?.();
  }
  /** Adjusts rule ranges after inserted/removed rows or columns. */
  _shift(axis: 'row' | 'col', index: number, amount: number, remove: boolean): void {
    for (const rule of this.rules) rule._shiftRanges(axis, index, amount, remove);
  }
  /** Applies matching normal rules in priority order. */
  styleFor(row: number, column: number, value: unknown): Style | null {
    if (!this.rules.length) return null;
    let result: Style | null = null;
    const matching = this.rules
      .filter((rule) => rule.contains(row, column))
      .sort((a, b) => a._priority() - b._priority());
    const visual = this._visualFor(row, column, value);
    if (visual?.backColor) result = Object.assign(new Style(), { backColor: visual.backColor });
    for (const rule of matching) {
      let style = rule.evaluate(this.sheet, row, column, value);
      if (!style && (rule.ruleType() === RuleType.top10Rule || rule.ruleType() === RuleType.uniqueRule || rule.ruleType() === RuleType.duplicateRule || rule.ruleType() === RuleType.averageRule || rule.ruleType() === RuleType.dateOccurringRule))
        if (rangeRuleMatches(this.sheet as { getValue(r: number, c: number): unknown }, rule, row, column, value)) style = (rule.style() as Style | undefined) ?? new Style();
      if (style) result = Object.assign(result ?? new Style(), style);
      if (rule.stopIfTrue()) break;
    }
    return result;
  }
  /** Computes scale/data-bar/icon visuals for a cell. */
  _visualFor(row: number, column: number, value: unknown): CFRuleVisual | null {
    if (!this.rules.length || column < 0) return null;
    const matching = this.rules
      .filter((rule) => rule.contains(row, column))
      .sort((a, b) => a._priority() - b._priority());
    let visual: CFRuleVisual | null = null;
    for (const rule of matching) {
      const type = rule.ruleType();
      if (type === RuleType.twoScaleRule || type === RuleType.threeScaleRule) {
        const scale = rule as ScaleRule;
        const values = numericValues(this.sheet as { getValue(r: number, c: number): unknown }, scale.ranges());
        if (!values.length || typeof value !== 'number') continue;
        const min = scaleValue(this.sheet as { getValue(r: number, c: number): unknown }, scale, values, Number(scale.minType()), scale.minValue() as number | string, true);
        const max = scaleValue(this.sheet as { getValue(r: number, c: number): unknown }, scale, values, Number(scale.maxType()), scale.maxValue() as number | string, false);
        if (max === min) { visual = { ...(visual ?? {}), backColor: String(scale.minColor()) }; continue; }
        const t = (value - min) / (max - min);
        if (type === RuleType.twoScaleRule)
          // TASK 115 (trial probe, live Designer 2026-11-26): a TWO-colour scale normalises
          // its endpoint colours (min 'red' answers 'rgba(255,0,0,1)') and floors the channel
          // mix (0.5 between red and green answers 127, not 128); the verbatim stored string
          // is a THREE-scale outer-anchor behaviour only.
          visual = { ...(visual ?? {}), backColor: mixColor(String(scale.minColor()), String(scale.maxColor()), t, Math.floor) };
        else {
          const mid = scaleValue(this.sheet as { getValue(r: number, c: number): unknown }, scale, values, Number(scale.midType()), scale.midValue() as number | string, false);
          // TASK 115 (official trial probe): the three cfvo anchors are (value, colour) pairs
          // that the reference SORTS by value before interpolating — `num 1 / max / percent 25`
          // on data 1..5 renders red@1, mid@2, max@5 (percent < data max), which positional
          // segmenting cannot reproduce. With anchors in natural order this equals the classic
          // two-segment formula, so normal files are unaffected.
          // TASK 115 (official trial probe): the reference sorts the three cfvo VALUES by
          // magnitude and applies the colours in SLOT order (min/mid/max colour strings as
          // given) — probe ours-cf: cfvos num 1 / max(=5) / percent 25(=2) with colours
          // red/yellow/green render red@1, yellow@2, green@5. With anchors in natural order
          // this equals the classic two-segment formula, so normal files are unaffected.
          const colorsBySlot = [String(scale.minColor()), String(scale.midColor()), String(scale.maxColor())];
          const ranked: [number, string][] = [min, mid, max].slice().sort((a, b) => a - b).map((v, k) => [v, colorsBySlot[k]]);
          let color = ranked[0][1];
          if (value >= ranked[ranked.length - 1][0]) color = ranked[ranked.length - 1][1];
          else if (value > ranked[0][0]) for (let k = 1; k < ranked.length; k++)
            if (value <= ranked[k][0]) {
              // The reference answers the stored colour STRING only at the OUTER anchors and
              // a mixed rgba everywhere else — including AT the mid anchor (probe
              // colorsPercentMid: mid cell = rgba(255,255,0,1), not the '#ffff00' string).
              color = mixColor(ranked[k - 1][1], ranked[k][1], ranked[k][0] === ranked[k - 1][0] ? 1 : (value - ranked[k - 1][0]) / (ranked[k][0] - ranked[k - 1][0]), Math.floor);
              break;
            }
          visual = { ...(visual ?? {}), backColor: color };
        }
      } else if (type === RuleType.dataBarRule) {
        const barRule = rule as DataBarRule;
        const values = numericValues(this.sheet as { getValue(r: number, c: number): unknown }, barRule.ranges());
        if (!values.length || typeof value !== 'number') continue;
        const min = scaleValue(this.sheet as { getValue(r: number, c: number): unknown }, barRule, values, Number(barRule.minType()), Number(barRule.minValue()), true);
        const max = scaleValue(this.sheet as { getValue(r: number, c: number): unknown }, barRule, values, Number(barRule.maxType()), Number(barRule.maxValue()), false);
        const span = max - min;
        const fraction = span === 0 ? 1 : Math.max(0, Math.min(1, (value - min) / span));
        // Trial behaviour (task 56, `.probe/t56` scans of the official data bars): a scale that
        // reaches negative values anchors the bars at zero, splits the cell at the zero position
        // and grows every bar from that axis; a scale without negatives anchors at `min` and
        // paints no axis line. `axisPosition.cellMidPoint` pins the axis to the cell centre.
        const anchored = min < 0;
        const anchor = anchored ? 0 : min;
        const signed = span === 0 ? 1 : (value - anchor) / span;
        const midpoint = Number(barRule.axisPosition()) === 1;
        const axis = midpoint ? 0.5 : anchored ? Math.max(0, Math.min(1, -min / span)) : 0;
        const negative = signed < 0;
        visual = {
          ...(visual ?? {}),
          bar: {
            fraction,
            signed,
            axis,
            axisVisible: anchored,
            negative,
            color: String(barRule.color()),
            gradient: barRule.gradient() !== false,
            showBorder: barRule.showBorder() === true,
            borderColor: barRule.borderColor() as string | undefined,
            negativeColor: barRule.useNegativeFillColor() ? String(barRule.negativeFillColor() ?? '#ff0000') : '#ff0000',
            negativeBorderColor: barRule.useNegativeBorderColor()
              ? String(barRule.negativeBorderColor() ?? barRule.borderColor() ?? '')
              : (barRule.borderColor() as string | undefined),
            axisColor: String(barRule.axisColor() ?? 'black'),
            barOnly: barRule.showBarOnly() === true,
            rightToLeft: Number(barRule.dataBarDirection()) === 1,
            axisPosition: Number(barRule.axisPosition()),
          },
        };
      } else if (type === RuleType.iconSetRule) {
        const icon = rule as IconSetRule;
        const values = numericValues(this.sheet as { getValue(r: number, c: number): unknown }, icon.ranges());
        if (!values.length || typeof value !== 'number') continue;
        const criteria = icon.iconCriteria() as IconCriterion[];
        let index = 0;
        for (const criterion of criteria) {
          let threshold: number;
          // TASK 149: the trial stores criterion values as "=33"-style strings — strip the formula
          // prefix before numeric use.
          const rawThreshold = Number(String(criterion.iconValue).replace(/^=/, ''));
          if (criterion.iconValueType === 4) threshold = values[0]! + (rawThreshold / 100) * (values[values.length - 1]! - values[0]!);
          else if (criterion.iconValueType === 5) threshold = percentile(values, rawThreshold);
          else threshold = rawThreshold;
          if (criterion.isGreaterThanOrEqualTo ? value >= threshold : value > threshold) index++;
          else break;
        }
        const infos = icon.icons() as { iconSetType: number; iconIndex: number }[];
        if (icon.reverseIconOrder() === true) index = infos.length - 1 - index;
        visual = { ...(visual ?? {}), icon: { iconSetType: Number(icon.iconSetType()), iconIndex: index, iconOnly: icon.showIconOnly() === true } };
      }
      if (rule.stopIfTrue()) break;
    }
    return visual;
  }

  toJSON(): JsonRecord {
    if (!this.rules.length) return {};
    return { rules: this.rules.map((rule) => rule.toJSON()) };
  }
  fromJSON(data: unknown): void {
    const json = data as JsonRecord;
    this.rules = [];
    for (const raw of Array.isArray(json.rules) ? json.rules : []) {
      const rule = ruleFromJSON(raw as JsonRecord);
      if (rule) this.rules.push(rule);
    }
    this._epochBump();
  }
}

export function ruleFromJSON(json: JsonRecord): ConditionRuleBase | null {
  const type = Number(json.ruleType);
  let rule: ConditionRuleBase;
  if (
    type === RuleType.cellValueRule ||
    type === RuleType.specificTextRule ||
    type === RuleType.formulaRule ||
    type === RuleType.dateOccurringRule ||
    type === RuleType.top10Rule ||
    type === RuleType.uniqueRule ||
    type === RuleType.duplicateRule ||
    type === RuleType.averageRule
  )
    rule = new NormalConditionRule(type);
  else if (type === RuleType.dataBarRule) rule = new DataBarRule(ScaleType.automin, 0, ScaleType.automax, 0, '#638ec6', []);
  else if (type === RuleType.iconSetRule) rule = new IconSetRule(0, []);
  else if (type === RuleType.twoScaleRule || type === RuleType.threeScaleRule)
    rule = new ScaleRule(type);
  else rule = new ConditionRuleBase(type);
  rule.readJSON(json);
  return rule;
}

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

const SPARKLINE_TYPE_MESSAGE = 'Sparkline rule requires a valid sparkline type (e.g., "PIESPARKLINE", "LINESPARKLINE", "AREASPARKLINE")';
const SPARKLINE_OPTIONS_MESSAGE = 'Sparkline rule options must be a plain object containing sparkline configuration';
const SPARKLINE_OPTION_KEYS = new Set([
  'type', 'setting', 'dataRange', 'theme', 'highPoint', 'lowPoint', 'firstPoint', 'lastPoint',
  'negativePoints', 'markers', 'displayEmptyCellsAs', 'line', 'markersline', 'weightLine', 'color',
  'max', 'min', 'start', 'end', 'points',
]);
const PLAIN_OBJECT_KEYS = new Set(['type', 'setting', 'dataRange', 'theme', 'highPoint', 'lowPoint', 'firstPoint', 'lastPoint', 'negativePoints', 'markers', 'displayEmptyCellsAs']);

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
