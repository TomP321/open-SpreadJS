import fs from 'node:fs';
import ts from 'typescript';
import { expect, it } from 'vitest';
import { annotateContract } from '../scripts/contract-docs.ts';
import { workbookMetadataContractDocs } from '../scripts/workbook-metadata-contract-docs.ts';

it('documents workbook metadata and grid layout declarations without changing types', () => {
  const contract = fs.readFileSync(
    new URL('../lib/generated/contract.txt', import.meta.url),
    'utf8',
  );
  const docs = workbookMetadataContractDocs();
  const documented = annotateContract(contract, docs);
  expect(docs.size).toBe(19);
  expect(documented.match(/\/\*\*/g)).toHaveLength(19);
  expect(docs.get('GC.Spread.Sheets.ResizeMode')).toContain(
    'ridimensionamento normale o suddiviso',
  );
  expect(documented).toContain(
    'non sono applicati dal renderer delle linguette',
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
