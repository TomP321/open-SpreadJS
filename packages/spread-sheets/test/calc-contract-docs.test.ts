import fs from 'node:fs';
import ts from 'typescript';
import { expect, it } from 'vitest';
import { annotateContract } from '../scripts/contract-docs.ts';
import { calcContractDocs } from '../scripts/calc-contract-docs.ts';

it('publishes calc API documentation without changing the generated contract syntax', () => {
  const contract = fs.readFileSync(
    new URL('../lib/generated/contract.txt', import.meta.url),
    'utf8',
  );
  const docs = calcContractDocs();
  const documented = annotateContract(contract, docs);
  expect(docs.size).toBe(23);
  expect(documented.match(/\/\*\*/g)).toHaveLength(23);
  expect(documented).toContain('la pianificazione asincrona non è disponibile');
  expect(documented).toContain(
    'Le callback che restituiscono Promise non vengono attese',
  );
  expect(documented).toContain('partial attualmente si comporta come auto');
  const printer = ts.createPrinter({ removeComments: true });
  function withoutComments(text: string): string {
    return printer.printFile(
      ts.createSourceFile('contract.d.ts', text, ts.ScriptTarget.Latest, true),
    );
  }
  expect(withoutComments(documented)).toBe(withoutComments(contract));
});
