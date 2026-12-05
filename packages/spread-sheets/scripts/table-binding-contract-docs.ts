import { originalDeclarationDoc } from './contract-docs.ts';

const sources = {
  'Bindings.CellBindingSource': 'features/binding.ts',
  'DataRange.DataRange': 'features/data-range.ts',
  'DataRange.DataRangeManager': 'features/data-range-manager.ts',
  'Tables.Table': 'features/table-model.ts',
  'Tables.TableManager': 'features/table-manager.ts',
  'Tables.TableColumn': 'features/table-column.ts',
  'Tables.TableStyle': 'features/table-style-record.ts',
  'Tables.TableTheme': 'features/table-theme.ts',
  'Tables.TableThemes': 'features/table-themes.ts',
  'Tables.CustomTableThemeManager': 'features/table-custom-theme-manager.ts',
  'Tables.TableRemoveOptions': 'generated/enums.ts',
};

/** Documentazione originale di tabelle del foglio, relativi temi e modelli di binding. */
export function tableBindingContractDocs(): Map<string, string> {
  const docs = new Map<string, string>();
  for (const [path, file] of Object.entries(sources)) {
    const name = path.slice(path.lastIndexOf('.') + 1);
    docs.set(`GC.Spread.Sheets.${path}`, originalDeclarationDoc(name, file));
  }
  return docs;
}
