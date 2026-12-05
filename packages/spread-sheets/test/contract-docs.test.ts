import ts from 'typescript';
import { expect, it } from 'vitest';
import {
  annotateContract,
  modelContractDocs,
} from '../scripts/contract-docs.ts';

it('adds original class documentation only to the matching qualified declarations', () => {
  const contract = [
    'declare namespace GC.Spread.Sheets {',
    '    class Workbook { getSheet(index: number): Worksheet; }',
    '    class Worksheet {}',
    '}',
    'declare namespace Other { class Workbook {} }',
  ].join('\n');
  const docs = modelContractDocs();
  const documented = annotateContract(contract, docs);
  expect(docs.size).toBe(9);
  expect(documented).toContain('Gestisce i fogli, il servizio di calcolo');
  expect(documented).toContain('Modello sparso del foglio di lavoro');
  expect(documented).toContain('declare namespace Other { class Workbook {} }');

  const printer = ts.createPrinter({ removeComments: true });
  function withoutComments(text: string): string {
    return printer.printFile(
      ts.createSourceFile('contract.d.ts', text, ts.ScriptTarget.Latest, true),
    );
  }
  expect(withoutComments(documented)).toBe(withoutComments(contract));
});
