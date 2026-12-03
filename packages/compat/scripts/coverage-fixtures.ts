import type { Entry } from './inventory.ts';

// Valid fixture for constructors that require a worksheet (report-only, the
// member descriptors below are read from the constructed instances).
function coverageSheet(GC: object): { rowOutlines: unknown } {
  const Ctor = (GC as { Spread: { Sheets: { Worksheet: new (name: string) => object } } }).Spread.Sheets.Worksheet;
  return new Ctor('Coverage') as { rowOutlines: unknown };
}

export function getConstructorArgs(GC: object, entry: Entry): unknown[] {
  // Constructors with required arguments are exercised with valid fixtures;
  // member counting still uses the same descriptors and NotImplemented marker.
  return entry.path.endsWith('.Worksheet') ? ['Coverage']
    : entry.path.endsWith('.CellRange') ? [coverageSheet(GC), 0, 0, 1, 1]
    : entry.path.endsWith('.Rect') ? [1, 2, 3, 4]
    : entry.path.endsWith('.OutlineInfo') ? [coverageSheet(GC).rowOutlines, 2, 11, 0]
    : entry.path.endsWith('.FloatingObject') ? ['Coverage', 0, 0, 10, 10]
    : entry.path.endsWith('.Picture') ? ['Coverage', '', 0, 0, 10, 10]
    : entry.path.endsWith('.DOMTableSlicer') ? ['Coverage', {}, 'Col']
    // TODO(tablesheet owner): TableSheetPanel needs (name, tableSheet, host); build a live
    // fixture the way the panel tests do. A proper fixture belongs to the tablesheet work.
    : entry.path.endsWith('.TableSheetPanel') ? ['Coverage', (() => {
      const ns = GC as {
        Spread: {
          Sheets: {
            Workbook: new (host?: unknown, options?: object) => {
              dataManager: () => { addTable: (n: string, o: object) => { addView: (n: string, c: string[]) => object } };
              addSheetTab: (i: number, n: string, t: unknown) => { setDataView: (v: object) => void };
            };
            SheetType: Record<string, unknown>;
          };
        };
      };
      const coverWb = new ns.Spread.Sheets.Workbook(undefined, { sheetCount: 0 });
      const coverView = coverWb.dataManager().addTable('cov', { data: [{ a: 1 }] }).addView('CovView', ['a']);
      const coverSheet = coverWb.addSheetTab(0, 'Cov', ns.Spread.Sheets.SheetType.tableSheet);
      coverSheet.setDataView(coverView);
      return coverSheet;
    })(), document.createElement('div')]
    : entry.path.endsWith('.TableSlicerData') ? [(() => {
      const WorkbookCtor = (GC as { Spread: { Sheets: { Workbook: new () => { getActiveSheet: () => { tables: { add: (n: string, r: number, c: number, rr: number, cc: number) => void, all: () => unknown[] } } } } } }).Spread.Sheets.Workbook;
      const coverWb = new WorkbookCtor();
      const coverSheet = coverWb.getActiveSheet();
      coverSheet.tables.add('CoverageTable', 0, 0, 2, 1);
      return coverSheet.tables.all()[0];
    })()]
    : entry.path.endsWith('.FormulaTextBox') || entry.path.endsWith('.StatusBar') ? [document.createElement('div')]
    : entry.path.endsWith('.NameBox') ? [document.createElement('div'), new ((GC as { Spread: { Sheets: { Workbook: new () => object } } }).Spread.Sheets.Workbook)()]
    : [undefined];
}
