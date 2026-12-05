import { originalDeclarationDoc } from './contract-docs.ts';

const classSources = {
  CustomSlicerThemeManager: 'themes-manager.ts',
  CustomTimelineThemeManager: 'themes-manager.ts',
  DOMTableSlicer: 'dom-table-slicer.ts',
  ItemSlicer: 'dom-item-slicer.ts',
  Slicer: 'slicer.ts',
  SlicerBorder: 'style-border.ts',
  SlicerCollection: 'collection.ts',
  SlicerStyle: 'style-model.ts',
  SlicerStyleInfo: 'style-info.ts',
  SlicerStyles: 'style-catalogue.ts',
  TableSlicerData: 'table-data.ts',
  TimelineStyle: 'style-timeline.ts',
  TimelineStyles: 'style-catalogue.ts',
};

/** Raccoglie la documentazione originale del modello slicer, dei controlli, degli stili e degli enum nei due namespace. */
export function slicerContractDocs(): Map<string, string> {
  const docs = new Map<string, string>();
  for (const [name, file] of Object.entries(classSources)) {
    docs.set(
      `GC.Spread.Sheets.Slicers.${name}`,
      originalDeclarationDoc(name, `features/slicers/${file}`),
    );
  }
  docs.set(
    'GC.Spread.Slicers.GeneralSlicerData',
    originalDeclarationDoc(
      'GeneralSlicerData',
      'features/slicers/general-data.ts',
    ),
  );
  for (const name of ['SlicerType', 'TimelineLevel']) {
    docs.set(
      `GC.Spread.Sheets.Slicers.${name}`,
      originalDeclarationDoc(name, 'generated/enums.ts'),
    );
  }
  for (const name of ['FilteredOutDataType', 'SlicerAggregateType']) {
    docs.set(
      `GC.Spread.Slicers.${name}`,
      originalDeclarationDoc(name, 'generated/enums.ts'),
    );
  }
  return docs;
}
