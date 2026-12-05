import { originalDeclarationDoc } from './contract-docs.ts';

const ruleSources = {
  ConditionalFormats: 'features/conditional-formatting.ts',
  ConditionRuleBase: 'features/cf-rule-base.ts',
  NormalConditionRule: 'features/cf-normal-rule.ts',
  ScaleRule: 'features/cf-scale-rule.ts',
  ScaleValue: 'features/cf-scale-value.ts',
  DataBarRule: 'features/cf-data-bar-rule.ts',
  IconCriterion: 'features/cf-icon-criterion.ts',
  IconSetRule: 'features/cf-icon-set-rule.ts',
  SparklineRule: 'features/cf-sparkline-rule.ts',
  StateRule: 'features/cf-state-rule.ts',
  AverageConditionType: 'generated/enums.ts',
  BarDirection: 'generated/enums.ts',
  DataBarAxisPosition: 'generated/enums.ts',
  DateOccurringType: 'generated/enums.ts',
  IconSetType: 'generated/enums.ts',
  IconValueType: 'generated/enums.ts',
  RuleType: 'generated/enums.ts',
  ScaleValueType: 'generated/enums.ts',
  TextComparisonOperators: 'generated/enums.ts',
  Top10ConditionType: 'generated/enums.ts',
};

/** JSDoc originali delle dichiarazioni delle regole di formattazione condizionale e delle impostazioni visive. */
export function conditionalFormattingContractDocs(): Map<string, string> {
  const docs = new Map<string, string>();
  for (const [name, file] of Object.entries(ruleSources)) {
    docs.set(
      `GC.Spread.Sheets.ConditionalFormatting.${name}`,
      originalDeclarationDoc(name, file),
    );
  }
  return docs;
}
