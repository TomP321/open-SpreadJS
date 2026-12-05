import ts from 'typescript';
import { expect, it } from 'vitest';
import { annotateContract } from '../scripts/contract-docs.ts';
import { filterOutlineContractDocs } from '../scripts/filter-outline-contract-docs.ts';

it('publishes all nine filter and outline declaration comments without changing the types', () => {
  const contract = [
    'declare namespace GC.Spread.Sheets {',
    '  enum SortState {}',
    '  namespace Filter { class RowFilterBase {} class HideRowFilter {} enum FilterActionType {} }',
    '  namespace Outlines { class Outline {} class OutlineInfo {} enum OutlineState {} enum OutlineDirection {} }',
    '  namespace OutlineColumn { class OutlineColumn {} }',
    '}',
    'declare namespace Other { class Outline {} }',
  ].join('\n');
  const docs = filterOutlineContractDocs();
  const documented = annotateContract(contract, docs);
  expect(docs.size).toBe(9);
  expect(documented.match(/\/\*\*/g)).toHaveLength(9);
  expect(documented).toContain('indici relativi delle colonne attive');
  expect(documented).toContain("indici inclusivi dell'asse a partire da 0");
  expect(documented).toContain('declare namespace Other { class Outline {} }');
  const printer = ts.createPrinter({ removeComments: true });
  function withoutComments(text: string): string {
    return printer.printFile(
      ts.createSourceFile('contract.d.ts', text, ts.ScriptTarget.Latest, true),
    );
  }
  expect(withoutComments(documented)).toBe(withoutComments(contract));
});
