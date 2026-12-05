import ts from 'typescript';
import { expect, it } from 'vitest';
import { annotateContract } from '../scripts/contract-docs.ts';
import { pivotEnumContractDocs } from '../scripts/pivot-enum-contract-docs.ts';

it('publishes all pivot enum docs in their respective namespaces without changing the contract', () => {
  const contract = [
    'declare namespace GC.Pivot {',
    '  enum DataPosition {} enum DateGroupType {} enum PivotAdvancedDateFilterBy {}',
    '  enum PivotCaptionFilterOperator {} enum PivotConditionType {} enum PivotDataType {}',
    '  enum PivotDateFilterOperator {} enum PivotShowDataAs {} enum PivotShowDataAsBaseItemType {}',
    '  enum PivotSourceFieldType {} enum PivotTop10FilterOperator {} enum PivotTop10FilterType {}',
    '  enum PivotValueFilterOperator {} enum SortType {} enum SubtotalType {}',
    '}',
    'declare namespace GC.Spread.Pivot {',
    '  enum CalcItemAggregation {} enum DisplayFields {} enum GrandTotalPosition {}',
    '  enum PivotAreaAxisType {} enum PivotAreaReference {} enum PivotAreaType {}',
    '  enum PivotPanelLayoutType {} enum PivotPanelSection {} enum PivotTableFieldType {}',
    '  enum PivotTableLayoutType {} enum SubtotalsPosition {} enum SortType {}',
    '}',
  ].join('\n');
  const docs = pivotEnumContractDocs();
  const documented = annotateContract(contract, docs);
  expect(docs.size).toBe(26);
  expect(documented.match(/\/\*\*/g)).toHaveLength(26);
  expect(documented).toContain(
    'le condizioni sulle date non hanno un valutatore dedicato',
  );
  expect(documented).toContain(
    'I rapporti non impostano un formato percentuale',
  );
  expect(documented).toContain('enum SubtotalsPosition {} enum SortType {}');
  const printer = ts.createPrinter({ removeComments: true });
  function withoutComments(text: string): string {
    return printer.printFile(
      ts.createSourceFile('contract.d.ts', text, ts.ScriptTarget.Latest, true),
    );
  }
  expect(withoutComments(documented)).toBe(withoutComments(contract));
});
