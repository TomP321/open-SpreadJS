import { Criteria } from './validator-enums.ts';
import { Range } from '../primitives.ts';
import { GC } from '../generated/enums.ts';
import { Condition } from './conditions.ts';
import { asRecord } from '../object-access.ts';
import { type JsonRecord } from '../serialization.ts';
import { writeValidatorJSON, writeValidatorConditionJSON } from './validator-json-write.ts';
import { readValidatorJSON } from './validator-json-read.ts';


function defaultHighlight(): string {
  return JSON.stringify({ type: 0, color: 'red' });
}

/**
 * A reusable cell validation rule, including optional edit messages and invalid-value highlighting.
 * Attach a factory-created instance to a cell with Worksheet.setDataValidator.
 * Direct value writes are not blocked by validation; check the candidate with isValid.
 * @example
 * const dv = GC.Spread.Sheets.DataValidation.createListValidator('open,closed');
 * sheet.setDataValidator(0, 0, dv);
 */
export class DefaultDataValidator {
  private conditionValue?: Condition;
  private typeValue = Criteria.anyValue;
  private comparisonOperatorValue?: number;
  private ignoreBlankValue = true;
  private dropdownValue = true;
  private errorStyleValue = 0;
  private showErrorMessageValue = true;
  private showInputMessageValue = true;
  private errorTitleValue = '';
  private errorMessageValue = '';
  private inputTitleValue = '';
  private inputMessageValue = '';
  private highlight = defaultHighlight();
  private precise = false;
  private ranges_: Range[] = [];
  constructor(condition?: Condition) {
    this.conditionValue = condition;
  }
  type(value?: number): number | this {
    if (value === undefined) return this.typeValue;
    this.typeValue = value;
    return this;
  }
  condition(value?: Condition): Condition | undefined | this {
    if (value === undefined) return this.conditionValue;
    this.conditionValue = value;
    return this;
  }
  /** Numeric `compareType` of a condition (the getter also returns `this` on set calls). */
  private static cmpOf(condition: Condition): number {
    const value: unknown = condition.compareType();
    return typeof value === 'number' ? value : 0;
  }
  /** Reads the operator inferred from the condition or stores a metadata override; setting it does not rebuild the predicate. */
  comparisonOperator(value?: number): number | this {
    if (value === undefined) {
      if (this.comparisonOperatorValue !== undefined) return this.comparisonOperatorValue;
      const condition = this.conditionValue;
      if (!condition) return 0;
      const ops = GC.Spread.Sheets.ConditionalFormatting.ComparisonOperators;
      const first = condition.item1();
      const second = condition.item2();
      if (first && second)
        return DefaultDataValidator.cmpOf(first) === 3 || DefaultDataValidator.cmpOf(second) === 3 ? ops.between : ops.notBetween;
      if (this.typeValue === Criteria.date || this.typeValue === Criteria.time) {
        const map: Record<number, number> = { 0: 0, 1: 1, 2: 4, 3: 5, 4: 2, 5: 3 };
        return map[DefaultDataValidator.cmpOf(condition)] ?? 0;
      }
      return DefaultDataValidator.cmpOf(condition);
    }
    this.comparisonOperatorValue = value;
    return this;
  }
  /** Accepts null, undefined and empty strings without testing the predicate; enabled by default. */
  ignoreBlank(value?: boolean): boolean | this {
    if (value === undefined) return this.ignoreBlankValue;
    this.ignoreBlankValue = !!value;
    this.conditionValue?.ignoreBlank(value);
    return this;
  }
  inCellDropdown(value?: boolean): boolean | this {
    if (value === undefined) return this.dropdownValue;
    this.dropdownValue = !!value;
    return this;
  }
  /** On value edits, stop and warning reject invalid input; information permits the edit and reports an event. */
  errorStyle(value?: number): number | this {
    if (value === undefined) return this.errorStyleValue;
    this.errorStyleValue = value;
    return this;
  }
  errorTitle(value?: string): string | this {
    if (value === undefined) return this.errorTitleValue;
    this.errorTitleValue = value;
    return this;
  }
  errorMessage(value?: string): string | this {
    if (value === undefined) return this.errorMessageValue;
    this.errorMessageValue = value;
    return this;
  }
  inputTitle(value?: string): string | this {
    if (value === undefined) return this.inputTitleValue;
    this.inputTitleValue = value;
    return this;
  }
  inputMessage(value?: string): string | this {
    if (value === undefined) return this.inputMessageValue;
    this.inputMessageValue = value;
    return this;
  }
  /** When false, invalid value edits are allowed without the rejection alert. */
  showErrorMessage(value?: boolean): boolean | this {
    if (value === undefined) return this.showErrorMessageValue;
    this.showErrorMessageValue = !!value;
    return this;
  }
  showInputMessage(value?: boolean): boolean | this {
    if (value === undefined) return this.showInputMessageValue;
    this.showInputMessageValue = !!value;
    return this;
  }
  /** Stores a highlight object as JSON text; the getter parses it when possible. Enable highlightInvalidData on the workbook to paint it. */
  highlightStyle(style?: JsonRecord | string): JsonRecord | string | this {
    if (style === undefined) {
      try {
        return asRecord(JSON.parse(this.highlight));
      } catch {
        return this.highlight;
      }
    }
    this.highlight = typeof style === 'string' ? style : JSON.stringify(style);
    return this;
  }
  /** Includes the time in date comparisons instead of comparing only the UTC calendar day. */
  preciseCompareDate(value?: boolean): boolean | this {
    if (value === undefined) return this.precise;
    this.precise = !!value;
    this.conditionValue?.preciseCompareDate(value);
    return this;
  }
  /** Reads the first operand (formula list/custom sources retain a leading =); missing coordinates default to zero. */
  value1(baseRow?: number, baseColumn?: number): unknown {
    const condition = this.conditionValue;
    if (!condition) return null;
    if (condition.item1()) return condition.item1()!.getExpected(null, baseRow ?? 0, baseColumn ?? 0);
    const formula = condition.formula();
    if ((this.typeValue === Criteria.custom || this.typeValue === Criteria.list) && formula)
      return '=' + String(formula);
    return condition.getExpected(null, baseRow ?? 0, baseColumn ?? 0);
  }
  /** Reads the second condition operand, falling back to value1 when none is stored. */
  value2(baseRow?: number, baseColumn?: number): unknown {
    const item = this.conditionValue?.item2();
    if (item) return item.getExpected(null, baseRow ?? 0, baseColumn ?? 0);
    return this.value1(baseRow, baseColumn);
  }
  /** Restores the default criteria, messages and highlight; does not clear the stored ranges or precision flag. */
  reset(): void {
    this.conditionValue = undefined;
    this.typeValue = Criteria.anyValue;
    this.comparisonOperatorValue = undefined;
    this.ignoreBlankValue = true;
    this.dropdownValue = true;
    this.errorStyleValue = 0;
    this.showErrorMessageValue = true;
    this.showInputMessageValue = true;
    this.errorTitleValue = '';
    this.errorMessageValue = '';
    this.inputTitleValue = '';
    this.inputMessageValue = '';
    this.highlight = defaultHighlight();
  }
  /** Resolves list choices using a worksheet evaluator and zero-based base coordinates. */
  getValidList(evaluator: unknown, baseRow: number, baseColumn: number): unknown[] {
    return this.conditionValue?.getValidList(evaluator, baseRow, baseColumn) ?? [];
  }
  /** Tests a candidate without writing it. Uses the worksheet as evaluator for formula-based conditions. */
  isValid(evaluator: unknown, baseRow: number, baseColumn: number, actual: unknown): boolean {
    if (this.typeValue === Criteria.anyValue) return true;
    if (this.ignoreBlankValue && (actual === null || actual === undefined || actual === '')) return true;
    if (!this.conditionValue) return true;
    return this.conditionValue.evaluate(evaluator, baseRow, baseColumn, actual);
  }
  _ranges(value?: Range[]): Range[] {
    if (value === undefined) return this.ranges_;
    this.ranges_ = value;
    return this.ranges_;
  }
  toJSON(): JsonRecord {
    return writeValidatorJSON(this);
  }
  private conditionToJSON(condition: Condition): JsonRecord {
    return writeValidatorConditionJSON(this, condition);
  }
  fromJSON(data: object): void {
    readValidatorJSON(this, data);
  }
}
