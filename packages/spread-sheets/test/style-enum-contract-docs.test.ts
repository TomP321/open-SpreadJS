import fs from 'node:fs';
import ts from 'typescript';
import { expect, it } from 'vitest';
import { annotateContract } from '../scripts/contract-docs.ts';
import { styleEnumContractDocs } from '../scripts/style-enum-contract-docs.ts';

it('documents grid style and positioning enums without changing the public types', () => {
  const contract = fs.readFileSync(
    new URL('../lib/generated/contract.txt', import.meta.url),
    'utf8',
  );
  const docs = styleEnumContractDocs();
  const documented = annotateContract(contract, docs);
  expect(docs.size).toBe(14);
  expect(documented.match(/\/\*\*/g)).toHaveLength(14);
  expect(docs.get('GC.Spread.Sheets.HyperlinkTargetType')).toContain(
    'Worksheet.setHyperlink',
  );
  expect(docs.get('GC.Spread.Sheets.Hyperlink.HyperlinkTargetType')).toContain(
    'Contesto di navigazione del browser',
  );
  expect(docs.get('GC.Spread.Sheets.PatternType')).toContain(
    'sfondo della cella definito come oggetto',
  );
  expect(docs.get('GC.Spread.Sheets.NumbersFitMode')).toContain(
    'Non implementato',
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
