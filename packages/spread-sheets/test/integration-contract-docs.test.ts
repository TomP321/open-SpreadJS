import fs from 'node:fs';
import ts from 'typescript';
import { expect, it } from 'vitest';
import { annotateContract } from '../scripts/contract-docs.ts';
import { integrationContractDocs } from '../scripts/integration-contract-docs.ts';

it('publishes original collaboration and file integration docs without modifying types', () => {
  const contract = fs.readFileSync(new URL('../lib/generated/contract.txt', import.meta.url), 'utf8');
  const docs = integrationContractDocs();
  const documented = annotateContract(contract, docs);
  expect(docs.size).toBe(10);
  expect(documented.match(/\/\*\*/g)).toHaveLength(10);
  expect(docs.get('GC.Spread.Sheets.Collaboration.Collaboration')).toContain('no network synchronization');
  expect(docs.get('GC.Spread.Sheets.IO.getPartialValues')).toContain('neither callback');
  expect(docs.get('GC.Spread.Sheets.IO.registerMaxDigitWidth')).toContain('not consulted');
  expect(docs.get('GC.Spread.Sheets.getTypeFromString')).toContain('Case-sensitive');
  const printer = ts.createPrinter({ removeComments: true });
  const withoutComments = (source: string) =>
    printer.printFile(ts.createSourceFile('contract.d.ts', source, ts.ScriptTarget.Latest, true));
  expect(withoutComments(documented)).toBe(withoutComments(contract));
});
