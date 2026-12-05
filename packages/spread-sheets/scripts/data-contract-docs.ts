import { originalDeclarationDoc } from './contract-docs.ts';

/** Raccoglie la documentazione del registro dati, della tabella, della vista e dei codici di stato. */
export function dataContractDocs(): Map<string, string> {
  const docs = new Map<string, string>();
  for (const [name, file] of Object.entries({
    DataManager: 'index.ts',
    Table: 'table.ts',
    View: 'view.ts',
  })) {
    docs.set(`GC.Data.${name}`, originalDeclarationDoc(name, `data/${file}`));
  }
  for (const name of ['RowColumnStates', 'StateRuleDirection', 'ViewArea']) {
    docs.set(
      `GC.Data.${name}`,
      originalDeclarationDoc(`GC.Data.${name}`, 'generated/enums.ts'),
    );
  }
  return docs;
}
