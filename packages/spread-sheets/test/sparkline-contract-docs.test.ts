import fs from 'node:fs';
import ts from 'typescript';
import { expect, it } from 'vitest';
import { annotateContract } from '../scripts/contract-docs.ts';
import { sparklineContractDocs } from '../scripts/sparkline-contract-docs.ts';

it('publishes the original classic and formula sparkline declaration docs without changing types', () => {
  const contract = fs.readFileSync(
    new URL('../lib/generated/contract.txt', import.meta.url),
    'utf8',
  );
  const docs = sparklineContractDocs();
  const documented = annotateContract(contract, docs);
  expect(docs.size).toBe(31);
  expect(documented.match(/\/\*\*/g)).toHaveLength(31);
  expect(documented).toContain('Minigrafico ancorato a una cella');
  expect(documented).toContain(
    'questo costruttore non implementa il calcolo né il disegno delle immagini',
  );
  expect(documented).toContain(
    'I grafici da formula non hanno limiti di gruppo condivisi',
  );
  const printer = ts.createPrinter({ removeComments: true });
  function withoutComments(text: string): string {
    return printer.printFile(
      ts.createSourceFile('contract.d.ts', text, ts.ScriptTarget.Latest, true),
    );
  }
  expect(withoutComments(documented)).toBe(withoutComments(contract));
});
