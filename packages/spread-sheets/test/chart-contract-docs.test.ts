import fs from 'node:fs';
import ts from 'typescript';
import { expect, it } from 'vitest';
import { annotateContract } from '../scripts/contract-docs.ts';
import { chartContractDocs } from '../scripts/chart-contract-docs.ts';

it('publishes original documentation for the 26 qualified chart declarations without changing types', () => {
  const contract = fs.readFileSync(
    new URL('../lib/generated/contract.txt', import.meta.url),
    'utf8',
  );
  const docs = chartContractDocs();
  const documented = annotateContract(contract, docs);
  expect(docs.size).toBe(26);
  expect(documented.match(/\/\*\*/g)).toHaveLength(26);
  expect(docs.get('GC.Spread.Sheets.Charts.Chart')).toContain('@example');
  expect(docs.get('GC.Spread.Sheets.Charts.SeriesCollection')).toContain(
    'ordine di visualizzazione a partire da zero',
  );
  expect(docs.get('GC.Spread.Sheets.Charts.DisplayUnit')).toContain(
    'Non implementato',
  );
  expect(docs.get('GC.Spread.Sheets.Charts.TextDirection')).toContain(
    'non implementano',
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
