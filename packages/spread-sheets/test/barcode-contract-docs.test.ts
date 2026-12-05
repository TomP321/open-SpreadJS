import fs from 'node:fs';
import ts from 'typescript';
import { expect, it } from 'vitest';
import { annotateContract } from '../scripts/contract-docs.ts';
import { barcodeContractDocs } from '../scripts/barcode-contract-docs.ts';

it('publishes original documentation for all barcode constructors without changing types', () => {
  const contract = fs.readFileSync(
    new URL('../lib/generated/contract.txt', import.meta.url),
    'utf8',
  );
  const docs = barcodeContractDocs();
  const documented = annotateContract(contract, docs);
  expect(docs.size).toBe(11);
  expect(documented.match(/\/\*\*/g)).toHaveLength(11);
  expect(docs.get('GC.Spread.Sheets.Barcode.Code49')).toContain(
    'non un simbolo Code 49 leggibile da uno scanner',
  );
  expect(docs.get('GC.Spread.Sheets.Barcode.QRCode')).toContain(
    'versioni fino alla 10',
  );
  expect(docs.get('GC.Spread.Sheets.Barcode.DataMatrix')).toContain(
    'ECC200 automatica',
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
