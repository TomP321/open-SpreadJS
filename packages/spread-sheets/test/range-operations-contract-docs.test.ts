import ts from 'typescript';
import { expect, it } from 'vitest';
import { annotateContract } from '../scripts/contract-docs.ts';
import { rangeOperationsContractDocs } from '../scripts/range-operations-contract-docs.ts';

it('publishes search, fill and auto-merge docs without changing the contract syntax', () => {
  const contract = [
    'declare namespace GC.Spread.Sheets {',
    '  enum SelectionMode {}',
    '  namespace AutoMerge { enum AutoMergeDirection {} enum AutoMergeMode {} enum SelectionMode {} }',
    '  namespace Fill { enum AutoFillType {} enum FillDateUnit {} enum FillDirection {} enum FillSeries {} enum FillType {} }',
    '  namespace Search {',
    '    class SearchCondition {} class SearchResult {}',
    '    enum SearchFlags {} enum SearchFoundFlags {} enum SearchOrder {}',
    '  }',
    '}',
  ].join('\n');
  const docs = rangeOperationsContractDocs();
  const documented = annotateContract(contract, docs);
  expect(docs.size).toBe(13);
  expect(documented.match(/\/\*\*/g)).toHaveLength(13);
  expect(documented).toContain('blockRange non è implementato');
  expect(documented).toContain(
    'Criterio di selezione memorizzato con una richiesta di auto-merge',
  );
  expect(documented).toContain('  enum SelectionMode {}\n');
  const printer = ts.createPrinter({ removeComments: true });
  function withoutComments(text: string): string {
    return printer.printFile(
      ts.createSourceFile('contract.d.ts', text, ts.ScriptTarget.Latest, true),
    );
  }
  expect(withoutComments(documented)).toBe(withoutComments(contract));
});
