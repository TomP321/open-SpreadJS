import { originalDeclarationDoc } from './contract-docs.ts';

const sources = {
  'Filter.RowFilterBase': 'features/filters.ts',
  'Filter.HideRowFilter': 'features/filters.ts',
  'Filter.FilterActionType': 'generated/enums.ts',
  'SortState': 'generated/enums.ts',
  'Outlines.Outline': 'features/outlines.ts',
  'Outlines.OutlineInfo': 'features/outline-info.ts',
  'Outlines.OutlineDirection': 'generated/enums.ts',
  'Outlines.OutlineState': 'generated/enums.ts',
  'OutlineColumn.OutlineColumn': 'features/outline-column.ts',
};

/** Original declaration documentation for row filters, sort order and worksheet outline models. */
export function filterOutlineContractDocs(): Map<string, string> {
  const docs = new Map<string, string>();
  for (const [path, file] of Object.entries(sources)) {
    const name = path.slice(path.lastIndexOf('.') + 1);
    docs.set(`GC.Spread.Sheets.${path}`, originalDeclarationDoc(name, file));
  }
  return docs;
}
