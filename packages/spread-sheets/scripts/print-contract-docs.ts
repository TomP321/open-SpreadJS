import { originalDeclarationDoc } from './contract-docs.ts';

/** Collect documentation for print settings, their enums and the PDF font registry. */
export function printContractDocs(): Map<string, string> {
  const sources = {
    'Print.PaperSize': 'print/paper-size.ts',
    'Print.PrintInfo': 'print/print-info.ts',
    'PDF.PDFFontsManager': 'pdf/fonts-manager.ts',
    'Print.PaperKind': 'generated/enums.ts',
    'Print.PrintCentering': 'generated/enums.ts',
    'Print.PrintPageOrder': 'generated/enums.ts',
    'Print.PrintPageOrientation': 'generated/enums.ts',
    'Print.PrintVisibilityType': 'generated/enums.ts',
  };
  const docs = new Map<string, string>();
  for (const [name, file] of Object.entries(sources)) {
    docs.set(`GC.Spread.Sheets.${name}`, originalDeclarationDoc(name.split('.').pop()!, file));
  }
  return docs;
}
