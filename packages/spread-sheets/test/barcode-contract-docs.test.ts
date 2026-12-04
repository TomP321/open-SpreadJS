import fs from 'node:fs';
import ts from 'typescript';
import { expect, it } from 'vitest';
import { annotateContract } from '../scripts/contract-docs.ts';
import { barcodeContractDocs } from '../scripts/barcode-contract-docs.ts';

it('publishes original documentation for all barcode constructors without changing types', () => {
  const contract = fs.readFileSync(new URL('../lib/generated/contract.txt', import.meta.url), 'utf8');
  const docs = barcodeContractDocs();
  const documented = annotateContract(contract, docs);
  expect(docs.size).toBe(11);
  expect(documented.match(/\/\*\*/g)).toHaveLength(11);
  expect(docs.get('GC.Spread.Sheets.Barcode.Code49')).toContain('not a scannable Code 49 symbol');
  expect(docs.get('GC.Spread.Sheets.Barcode.QRCode')).toContain('versions through 10');
  expect(docs.get('GC.Spread.Sheets.Barcode.DataMatrix')).toContain('automatic ECC200');
  const printer = ts.createPrinter({ removeComments: true });
  const withoutComments = (source: string) =>
    printer.printFile(ts.createSourceFile('contract.d.ts', source, ts.ScriptTarget.Latest, true));
  expect(withoutComments(documented)).toBe(withoutComments(contract));
});
