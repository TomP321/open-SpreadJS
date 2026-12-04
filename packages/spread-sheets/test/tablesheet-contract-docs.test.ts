import ts from 'typescript';
import { expect, it } from 'vitest';
import { annotateContract } from '../scripts/contract-docs.ts';
import { tableSheetContractDocs } from '../scripts/tablesheet-contract-docs.ts';

it('publishes nine qualified TableSheet-area docs without changing the contract', () => {
  const contract = [
    'declare namespace GC.Spread.Sheets {',
    '  enum GroupSort { none = 0 } enum RowColumnStates { active = 16 }',
    '  namespace TableSheet {',
    '    class TableSheet {} class TableSheetPanel {} class BuiltInRowActions {}',
    '    enum ActionType { remove = 0 } enum GroupLayoutMode { tabular = 0 }',
    '    enum GroupOutlinePosition { none = 0 } enum ShowSourceOptions { none = 0 }',
    '  }',
    '}',
    'declare namespace GC.Data { enum RowColumnStates { updated = 256 } }',
  ].join('\n');
  const docs = tableSheetContractDocs();
  const documented = annotateContract(contract, docs);
  expect(docs.size).toBe(9);
  expect(documented.match(/\/\*\*/g)).toHaveLength(9);
  expect(documented).toContain('Data-backed worksheet tab');
  expect(documented).toContain('DOM field panel');
  expect(documented).toContain('Shared row-action descriptors');
  expect(documented).toContain('declare namespace GC.Data { enum RowColumnStates { updated = 256 } }');
  const printer = ts.createPrinter({ removeComments: true });
  function withoutComments(text: string): string {
    return printer.printFile(ts.createSourceFile('contract.d.ts', text, ts.ScriptTarget.Latest, true));
  }
  expect(withoutComments(documented)).toBe(withoutComments(contract));
});
