import type { GC } from '@mescius/spread-sheets';
import type { Style, Worksheet } from './contract-types.ts';
import { extendView } from './view-helpers.ts';

/**
 * `sheet.conditionalFormats` viewed with the `null` second rule value the core
 * accepts (the contract types both rule values as non-nullable `Object`).
 */
export interface CellValueRuleWriter {
  addCellValueRule(
    comparisonOperator: GC.Spread.Sheets.ConditionalFormatting.ComparisonOperators,
    value1: unknown,
    value2: unknown,
    style: Style,
    ranges: GC.Spread.Sheets.Range[],
  ): GC.Spread.Sheets.ConditionalFormatting.ConditionRuleBase;
}
export function conditionRulesOf(
  sheet: Worksheet,
): CellValueRuleWriter & Worksheet['conditionalFormats'] {
  return extendView<CellValueRuleWriter, Worksheet['conditionalFormats']>(
    sheet.conditionalFormats,
  );
}

/**
 * The Rules Manager / New Rule dialog's view of `sheet.conditionalFormats`: the
 * collection accessors and `add*` rule builders viewed with the plain rule-style
 * and range records the dialogs hand them (the contract types those parameters as
 * concrete `Style`/`Range` instances the dialog cannot build without importing
 * them, and its `getRules` requires row/column while the manager wants every
 * rule). Overrides the contract signatures the same way `CellValueRuleWriter`
 * does, so the CF code needs no local cast.
 */
/** One rule as the manager reads it: `stopIfTrue` is the only member called directly. */
export interface ConditionRuleView {
  stopIfTrue(value?: boolean): unknown;
}
/**
 * Data-bar rule as our core implements it: `gradient` is the solid-fill gallery marker the
 * ribbon writes after `addDataBarRule` (TASK 75 probe; the contract's `ConditionRuleBase`
 * return type declares no such member).
 */
export interface DataBarRuleView {
  gradient(value?: boolean): unknown;
}
export interface ConditionalFormatsInternals {
  getRules(): unknown[];
  getRule(index: number): ConditionRuleView | undefined;
  removeRule(rule: unknown): void;
  addRule(rule: unknown): unknown;
  addDataBarRule(
    minType: number,
    min: unknown,
    maxType: number,
    max: unknown,
    color: string,
    ranges: unknown[],
  ): DataBarRuleView;
  add2ScaleRule(
    minType: number,
    min: unknown,
    minColor: string,
    maxType: number,
    max: unknown,
    maxColor: string,
    ranges: unknown[],
  ): unknown;
  add3ScaleRule(
    minType: number,
    min: unknown,
    minColor: string,
    midType: number,
    mid: unknown,
    midColor: string,
    maxType: number,
    max: unknown,
    maxColor: string,
    ranges: unknown[],
  ): unknown;
  addIconSetRule(iconSetType: number, ranges: unknown[]): unknown;
  addFormulaRule(formula: string, style: unknown, ranges: unknown[]): unknown;
  addCellValueRule(
    operator: number,
    value1: unknown,
    value2: unknown,
    style: unknown,
    ranges: unknown[],
  ): unknown;
  addSpecificTextRule(
    operator: number,
    text: string,
    style: unknown,
    ranges: unknown[],
  ): unknown;
  addDateOccurringRule(
    type: number,
    style: unknown,
    ranges: unknown[],
  ): unknown;
  addTop10Rule(
    direction: number,
    rank: number,
    style: unknown,
    ranges: unknown[],
    isPercent: boolean,
  ): unknown;
  addAverageRule(type: number, style: unknown, ranges: unknown[]): unknown;
  addUniqueRule(style: unknown, ranges: unknown[]): unknown;
  addDuplicateRule(style: unknown, ranges: unknown[]): unknown;
  addRowStateRule(state: number, style: unknown, ranges: unknown[]): unknown;
  addColumnStateRule(state: number, style: unknown, ranges: unknown[]): unknown;
}
export function conditionFormatsOf(
  sheet: Worksheet,
): ConditionalFormatsInternals {
  return extendView<
    ConditionalFormatsInternals,
    Worksheet['conditionalFormats']
  >(sheet.conditionalFormats);
}
