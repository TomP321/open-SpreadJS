import { originalDeclarationDoc } from './contract-docs.ts';

/** Raccoglie la documentazione dei costruttori barcode del core creati da factory. */
export function barcodeContractDocs(): Map<string, string> {
  const docs = new Map<string, string>();
  for (const name of [
    'Codabar',
    'Code128',
    'Code39',
    'Code49',
    'Code93',
    'DataMatrix',
    'EAN13',
    'EAN8',
    'GS1_128',
    'PDF417',
    'QRCode',
  ]) {
    docs.set(
      'GC.Spread.Sheets.Barcode.' + name,
      originalDeclarationDoc(name, 'features/barcode-ex.ts'),
    );
  }
  return docs;
}
