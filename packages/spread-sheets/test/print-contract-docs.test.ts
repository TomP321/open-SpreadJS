import fs from 'node:fs';
import ts from 'typescript';
import { expect, it } from 'vitest';
import { annotateContract } from '../scripts/contract-docs.ts';
import { printContractDocs } from '../scripts/print-contract-docs.ts';

it('includes the original print and PDF font declaration documentation without changing types', () => {
  const contract = fs.readFileSync(
    new URL('../lib/generated/contract.txt', import.meta.url),
    'utf8',
  );
  const docs = printContractDocs();
  const documented = annotateContract(contract, docs);
  expect(docs.size).toBe(8);
  expect(documented.match(/\/\*\*/g)).toHaveLength(8);
  expect(documented).toContain('centesimi di pollice');
  expect(documented).toContain('Registro condiviso dei font TrueType');
  expect(documented).toContain('auto equivale a downThenOver');
  const printer = ts.createPrinter({ removeComments: true });
  function withoutComments(text: string): string {
    return printer.printFile(
      ts.createSourceFile('contract.d.ts', text, ts.ScriptTarget.Latest, true),
    );
  }
  expect(withoutComments(documented)).toBe(withoutComments(contract));
});
