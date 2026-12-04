import { originalDeclarationDoc } from './contract-docs.ts';

/** Collect public pivot report, manager, field panel, theme and slicer class documentation. */
export function pivotClassContractDocs(): Map<string, string> {
  const docs = new Map<string, string>();
  for (const [name, file] of Object.entries({
    PivotTable: 'pivot/pivot-table.ts',
    PivotPanel: 'pivot/panel-class.ts',
    PivotTableStyle: 'pivot/theme-style.ts',
    PivotTableTheme: 'pivot/theme-container.ts',
    PivotTableThemes: 'pivot/theme-statics.ts',
    CustomPivotTableThemeManager: 'pivot/theme-manager.ts',
    PivotTableItemSlicer: 'features/slicers/pivot-item-slicer.ts',
    PivotTableTimelineSlicer: 'features/slicers/pivot-timeline-slicer.ts',
  })) {
    docs.set(`GC.Spread.Pivot.${name}`, originalDeclarationDoc(name, file));
  }
  docs.set('GC.Spread.Pivot.PivotTable.PivotTableViewManager', originalDeclarationDoc('PivotTableViewManager', 'pivot/views.ts'));
  docs.set('GC.Spread.Sheets.PivotTableManager', originalDeclarationDoc('PivotTableManager', 'pivot/manager.ts'));
  return docs;
}
