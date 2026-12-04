import { GC as Enums } from './generated/enums.ts';
import {
  Condition,
  ConditionRuleBase,
  ConditionalFormats,
  DataBarRule,
  IconCriterion,
  IconSetRule,
  NormalConditionRule,
  ScaleRule,
  ScaleValue,
  SparklineRule,
  StateRule,
  SparklineFormulaBuilder,
  DateExConditionExpectType,
  CF_CELL_PLACEHOLDER,
  CF_RANGE_PLACEHOLDER,
  normalizeSparklineFormulaPlaceholdersForCollaboration,
  restoreSparklineFormulaPlaceholders,
  validateSparklineOptions,
  validateSparklineType,
} from './features/conditional-formatting.ts';

export function sheetConditionalFormatting() {
  return {
    ConditionalFormatting: {
      ...Enums.Spread.Sheets.ConditionalFormatting,
      Condition,
      ConditionRuleBase,
      ConditionalFormats,
      NormalConditionRule,
      ScaleRule,
      ScaleValue,
      DataBarRule,
      IconCriterion,
      IconSetRule,
      StateRule,
      SparklineRule,
      SparklineFormulaBuilder,
      DateExConditionExpectType,
      CF_CELL_PLACEHOLDER,
      CF_RANGE_PLACEHOLDER,
      normalizeSparklineFormulaPlaceholdersForCollaboration,
      restoreSparklineFormulaPlaceholders,
      validateSparklineOptions,
      validateSparklineType,
    },
  };
}
