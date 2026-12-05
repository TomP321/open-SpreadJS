import ts from 'typescript';
import { expect, it } from 'vitest';
import { annotateContract } from '../scripts/contract-docs.ts';
import { validationContractDocs } from '../scripts/validation-contract-docs.ts';

it('adds all 23 original validation and condition docs to the qualified declarations only', () => {
  const contract = [
    'declare namespace GC.Spread.Sheets.DataValidation {',
    '  class DefaultDataValidator {}',
    '  function createListValidator(): DefaultDataValidator;',
    '  function createFormulaListValidator(): DefaultDataValidator;',
    '  function createFormulaValidator(): DefaultDataValidator;',
    '  function createNumberValidator(): DefaultDataValidator;',
    '  function createTextLengthValidator(): DefaultDataValidator;',
    '  function createDateValidator(): DefaultDataValidator;',
    '  function createTimeValidator(): DefaultDataValidator;',
    '  enum CriteriaType {} enum DataValidationResult {} enum ErrorStyle {}',
    '  enum HighlightPosition {} enum HighlightType {}',
    '}',
    'declare namespace GC.Spread.Sheets.ConditionalFormatting {',
    '  class Condition {} enum ConditionType {} enum ColorCompareType {}',
    '  enum ComparisonOperators {} enum CustomValueType {} enum DateCompareType {}',
    '  enum GeneralComparisonOperators {} enum LogicalOperators {} enum QuarterType {} enum TextCompareType {}',
    '}',
    'declare namespace Other { class Condition {} enum ErrorStyle {} }',
  ].join('\n');
  const docs = validationContractDocs();
  const documented = annotateContract(contract, docs);
  expect(docs.size).toBe(23);
  expect(documented.match(/\/\*\*/g)).toHaveLength(23);
  expect(documented).toContain(
    'Regola di validazione riutilizzabile per le celle',
  );
  expect(documented).toContain(
    'la valutazione delle relazioni combina sempre le due condizioni con AND',
  );
  expect(documented).toContain(
    'notBetween costruisce attualmente lo stesso intervallo inclusivo',
  );
  expect(documented).toContain(
    'declare namespace Other { class Condition {} enum ErrorStyle {} }',
  );
  const printer = ts.createPrinter({ removeComments: true });
  function withoutComments(text: string): string {
    return printer.printFile(
      ts.createSourceFile('contract.d.ts', text, ts.ScriptTarget.Latest, true),
    );
  }
  expect(withoutComments(documented)).toBe(withoutComments(contract));
});
