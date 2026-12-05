import fs from 'node:fs';
import ts from 'typescript';
import { expect, it } from 'vitest';
import { annotateContract } from '../scripts/contract-docs.ts';
import { cellMutationContractDocs } from '../scripts/cell-mutation-contract-docs.ts';

it('documents clipboard and cell mutation options without changing the public types', () => {
  const contract = fs.readFileSync(
    new URL('../lib/generated/contract.txt', import.meta.url),
    'utf8',
  );
  const docs = cellMutationContractDocs();
  const documented = annotateContract(contract, docs);
  expect(docs.size).toBe(14);
  expect(documented.match(/\/\*\*/g)).toHaveLength(14);
  expect(docs.get('GC.Spread.Sheets.CopyToOptions')).toContain('validazione');
  expect(docs.get('GC.Spread.Sheets.ClipboardPasteOptions')).toContain(
    'Parziale',
  );
  expect(docs.get('GC.Spread.Sheets.TransformScope')).toContain(
    'Non implementato',
  );
  expect(docs.get('GC.Spread.Sheets.UsedRangeType')).toContain(
    'estensione di -1',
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
