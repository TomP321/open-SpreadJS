import { originalDeclarationDoc } from './contract-docs.ts';

/** Raccoglie la documentazione del core su collaborazione, integrazione dei file e ricerca legacy. */
export function integrationContractDocs(): Map<string, string> {
  const docs = new Map<string, string>();
  const prefix = 'GC.Spread.Sheets.';
  for (const name of [
    'Collaboration.BrowsingMode',
    'Collaboration.OpType',
    'Collaboration.PermissionTypes',
    'FileType',
    'IO.ErrorCode',
    'OpenMode',
  ]) {
    const path = prefix + name;
    docs.set(path, originalDeclarationDoc(path, 'generated/enums.ts'));
  }
  docs.set(
    prefix + 'Collaboration.Collaboration',
    originalDeclarationDoc('Collaboration', 'collaboration-model.ts'),
  );
  docs.set(
    prefix + 'IO.getPartialValues',
    originalDeclarationDoc('getPartialValues', 'io-partial-values.ts'),
  );
  docs.set(
    prefix + 'IO.registerMaxDigitWidth',
    originalDeclarationDoc('registerMaxDigitWidth', 'io-core.ts'),
  );
  docs.set(
    prefix + 'getTypeFromString',
    originalDeclarationDoc('getTypeFromString', 'namespace-sheet-tools.ts'),
  );
  return docs;
}
