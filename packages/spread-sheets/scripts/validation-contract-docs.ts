import { originalDeclarationDoc } from './contract-docs.ts';

const validationSources = {
  DefaultDataValidator: 'features/default-data-validator.ts',
  createDateValidator: 'features/validator-dates.ts',
  createTimeValidator: 'features/validator-dates.ts',
  createNumberValidator: 'features/validator-number.ts',
  createTextLengthValidator: 'features/validator-number.ts',
  createListValidator: 'features/validator-factory.ts',
  createFormulaListValidator: 'features/validator-factory.ts',
  createFormulaValidator: 'features/validator-factory.ts',
  CriteriaType: 'generated/enums.ts',
  DataValidationResult: 'generated/enums.ts',
  ErrorStyle: 'generated/enums.ts',
  HighlightPosition: 'generated/enums.ts',
  HighlightType: 'generated/enums.ts',
};

const conditionSources = {
  Condition: 'features/conditions.ts',
  ColorCompareType: 'generated/enums.ts',
  ComparisonOperators: 'generated/enums.ts',
  ConditionType: 'generated/enums.ts',
  CustomValueType: 'generated/enums.ts',
  DateCompareType: 'generated/enums.ts',
  GeneralComparisonOperators: 'generated/enums.ts',
  LogicalOperators: 'generated/enums.ts',
  QuarterType: 'generated/enums.ts',
  TextCompareType: 'generated/enums.ts',
};

/** Documentazione originale delle dichiarazioni dei validatori e delle condizioni condivise. */
export function validationContractDocs(): Map<string, string> {
  const docs = new Map<string, string>();
  for (const [namespace, sources] of Object.entries({
    DataValidation: validationSources,
    ConditionalFormatting: conditionSources,
  })) {
    for (const [name, file] of Object.entries(sources)) {
      docs.set(
        `GC.Spread.Sheets.${namespace}.${name}`,
        originalDeclarationDoc(name, file),
      );
    }
  }
  return docs;
}
