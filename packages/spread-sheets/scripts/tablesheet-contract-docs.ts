import { originalDeclarationDoc } from './contract-docs.ts';

/** Raccoglie la documentazione delle dichiarazioni di TableSheet, pannello, azioni di riga e raggruppamento. */
export function tableSheetContractDocs(): Map<string, string> {
  const prefix = 'GC.Spread.Sheets';
  const docs = new Map<string, string>();
  for (const [name, file] of Object.entries({
    TableSheet: 'tablesheet/index.ts',
    TableSheetPanel: 'tablesheet/panel.ts',
    BuiltInRowActions: 'built-in-row-actions.ts',
  })) {
    docs.set(
      `${prefix}.TableSheet.${name}`,
      originalDeclarationDoc(name, file),
    );
  }
  for (const name of [
    'GroupSort',
    'RowColumnStates',
    'TableSheet.ActionType',
    'TableSheet.GroupLayoutMode',
    'TableSheet.GroupOutlinePosition',
    'TableSheet.ShowSourceOptions',
  ]) {
    const qualified = `${prefix}.${name}`;
    docs.set(
      qualified,
      originalDeclarationDoc(qualified, 'generated/enums.ts'),
    );
  }
  return docs;
}
