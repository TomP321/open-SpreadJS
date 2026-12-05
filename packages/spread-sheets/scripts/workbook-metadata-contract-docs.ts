import { originalDeclarationDoc } from './contract-docs.ts';

/** Raccoglie la documentazione originale dei metadati del workbook e delle opzioni di layout della griglia. */
export function workbookMetadataContractDocs(): Map<string, string> {
  const classes = {
    CustomDocPropsManager: 'features/custom-doc-props-manager.ts',
    SheetTabStyleManager: 'features/sheet-tab-style-manager.ts',
  };
  const enums = [
    'AllowDragHeaderToMove',
    'AllSheetsListVisibility',
    'AutoFitType',
    'HeaderAutoText',
    'HeaderOptions',
    'ResizeMode',
    'ResizeZeroIndicator',
    'ScrollbarAppearance',
    'SelectionPolicy',
    'SelectionUnit',
    'SheetArea',
    'SheetTabState',
    'SheetTabVisible',
    'SheetType',
    'ShowResizeTip',
    'ShowScrollTip',
    'TabStripPosition',
  ];
  const docs = new Map<string, string>();
  for (const [name, file] of Object.entries(classes)) {
    docs.set(`GC.Spread.Sheets.${name}`, originalDeclarationDoc(name, file));
  }
  for (const name of enums) {
    const path = `GC.Spread.Sheets.${name}`;
    docs.set(path, originalDeclarationDoc(path, 'generated/enums.ts'));
  }
  return docs;
}
