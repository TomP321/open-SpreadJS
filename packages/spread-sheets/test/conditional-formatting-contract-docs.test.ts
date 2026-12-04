import ts from 'typescript';
import { expect, it } from 'vitest';
import { annotateContract } from '../scripts/contract-docs.ts';
import { conditionalFormattingContractDocs } from '../scripts/conditional-formatting-contract-docs.ts';

it('documents all 20 remaining conditional formatting declarations without changing the contract syntax', () => {
  const contract = [
    'declare namespace GC.Spread.Sheets.ConditionalFormatting {',
    '  class ConditionalFormats {} class ConditionRuleBase {}',
    '  class NormalConditionRule {} class ScaleRule {} class ScaleValue {}',
    '  class DataBarRule {} class IconCriterion {} class IconSetRule {}',
    '  class SparklineRule {} class StateRule {}',
    '  enum AverageConditionType {} enum BarDirection {} enum DataBarAxisPosition {}',
    '  enum DateOccurringType {} enum IconSetType {} enum IconValueType {}',
    '  enum RuleType {} enum ScaleValueType {} enum TextComparisonOperators {} enum Top10ConditionType {}',
    '}',
    'declare namespace Other { class StateRule {} enum RuleType {} }',
  ].join('\n');
  const docs = conditionalFormattingContractDocs();
  const documented = annotateContract(contract, docs);
  expect(docs.size).toBe(20);
  expect(documented.match(/\/\*\*/g)).toHaveLength(20);
  expect(documented).toContain('Worksheet-owned collection of conditional formatting rules');
  expect(documented).toContain('state-driven style evaluation is not implemented');
  expect(documented).toContain('Formula thresholds are partial');
  expect(documented).toContain('declare namespace Other { class StateRule {} enum RuleType {} }');
  const printer = ts.createPrinter({ removeComments: true });
  function withoutComments(text: string): string {
    return printer.printFile(ts.createSourceFile('contract.d.ts', text, ts.ScriptTarget.Latest, true));
  }
  expect(withoutComments(documented)).toBe(withoutComments(contract));
});
