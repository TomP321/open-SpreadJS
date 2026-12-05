import ts from 'typescript';
import { expect, it } from 'vitest';
import { annotateContract } from '../scripts/contract-docs.ts';
import { dataContractDocs } from '../scripts/data-contract-docs.ts';

it('publishes the six GC.Data declaration docs without altering types or the Sheets enum of the same name', () => {
  const contract = [
    'declare namespace GC.Data {',
    '  class DataManager {} class Table {} class View {}',
    '  enum RowColumnStates { dirty = 64 } enum StateRuleDirection { row = 1 } enum ViewArea { viewport = 3 }',
    '}',
    'declare namespace GC.Spread.Sheets { enum RowColumnStates { invalid = 2 } class Table {} }',
  ].join('\n');
  const docs = dataContractDocs();
  const documented = annotateContract(contract, docs);
  expect(docs.size).toBe(6);
  expect(documented.match(/\/\*\*/g)).toHaveLength(6);
  expect(documented).toContain('Registro delle tabelle dati per nome');
  expect(documented).toContain('Proiezione di una tabella');
  expect(documented).toContain(
    'hasRowState di TableSheet riconosce attualmente',
  );
  expect(documented).toContain(
    'declare namespace GC.Spread.Sheets { enum RowColumnStates { invalid = 2 } class Table {} }',
  );
  const printer = ts.createPrinter({ removeComments: true });
  function withoutComments(text: string): string {
    return printer.printFile(
      ts.createSourceFile('contract.d.ts', text, ts.ScriptTarget.Latest, true),
    );
  }
  expect(withoutComments(documented)).toBe(withoutComments(contract));
});
