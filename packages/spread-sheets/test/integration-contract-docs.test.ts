import fs from 'node:fs';
import ts from 'typescript';
import { expect, it } from 'vitest';
import { annotateContract } from '../scripts/contract-docs.ts';
import { integrationContractDocs } from '../scripts/integration-contract-docs.ts';

it('publishes original collaboration and file integration docs without modifying types', () => {
  const contract = fs.readFileSync(
    new URL('../lib/generated/contract.txt', import.meta.url),
    'utf8',
  );
  const docs = integrationContractDocs();
  const documented = annotateContract(contract, docs);
  expect(docs.size).toBe(10);
  expect(documented.match(/\/\*\*/g)).toHaveLength(10);
  expect(docs.get('GC.Spread.Sheets.Collaboration.Collaboration')).toContain(
    'nessuna sincronizzazione in rete',
  );
  expect(docs.get('GC.Spread.Sheets.IO.getPartialValues')).toContain(
    'nessuna delle due callback',
  );
  expect(docs.get('GC.Spread.Sheets.IO.registerMaxDigitWidth')).toContain(
    'non viene consultata',
  );
  expect(docs.get('GC.Spread.Sheets.getTypeFromString')).toContain(
    'Nome sensibile alle maiuscole e minuscole',
  );
  const printer = ts.createPrinter({ removeComments: true });
  const withoutComments = (source: string) =>
    printer.printFile(
      ts.createSourceFile(
        'contract.d.ts',
        source,
        ts.ScriptTarget.Latest,
        true,
      ),
    );
  expect(withoutComments(documented)).toBe(withoutComments(contract));
});
