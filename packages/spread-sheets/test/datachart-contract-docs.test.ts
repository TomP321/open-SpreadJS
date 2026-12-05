import fs from 'node:fs';
import ts from 'typescript';
import { expect, it } from 'vitest';
import { annotateContract } from '../scripts/contract-docs.ts';
import { dataChartContractDocs } from '../scripts/datachart-contract-docs.ts';

it('publishes the table-bound chart documentation without changing the contract', () => {
  const contract = fs.readFileSync(new URL('../lib/generated/contract.txt', import.meta.url), 'utf8');
  const docs = dataChartContractDocs();
  const documented = annotateContract(contract, docs);
  expect(docs.size).toBe(30);
  expect(documented.match(/\/\*\*/g)).toHaveLength(30);
  expect(documented).toContain('Floating canvas chart backed by a named GC.Data table');
  expect(documented).toContain('other inspector sections and data binding are placeholders');
  expect(documented).toContain('line and area marks join points with straight segments');
  const printer = ts.createPrinter({ removeComments: true });
  function withoutComments(text: string): string {
    return printer.printFile(ts.createSourceFile('contract.d.ts', text, ts.ScriptTarget.Latest, true));
  }
  expect(withoutComments(documented)).toBe(withoutComments(contract));
});
