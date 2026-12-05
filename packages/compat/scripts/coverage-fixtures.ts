import type { Entry } from './inventory.ts';

// Valid fixture for constructors that require a worksheet (report-only, the
// member descriptors below are read from the constructed instances).
function coverageSheet(GC: object): { rowOutlines: unknown } {
  // GC is the dynamically imported distribution; the fixture needs the worksheet's rowOutlines.
  const Ctor = (
    GC as {
      Spread: {
        Sheets: { Worksheet: new (name: string) => { rowOutlines: unknown } };
      };
    }
  ).Spread.Sheets.Worksheet;
  return new Ctor('Coverage');
}

export function getConstructorArgs(GC: object, entry: Entry): unknown[] {
  // Constructors with required arguments are exercised with valid fixtures;
  // member counting still uses the same descriptors and NotImplemented marker.
  if (entry.path.endsWith('.Worksheet')) return ['Coverage'];
  if (entry.path.endsWith('.CellRange')) return [coverageSheet(GC), 0, 0, 1, 1];
  if (entry.path.endsWith('.Rect')) return [1, 2, 3, 4];
  if (entry.path.endsWith('.OutlineInfo'))
    return [coverageSheet(GC).rowOutlines, 2, 11, 0];
  if (entry.path.endsWith('.FloatingObject')) return ['Coverage', 0, 0, 10, 10];
  if (entry.path.endsWith('.Picture')) return ['Coverage', '', 0, 0, 10, 10];
  if (entry.path.endsWith('.DOMTableSlicer')) return ['Coverage', {}, 'Col'];
  // TODO(tablesheet owner): TableSheetPanel needs (name, tableSheet, host); build a live
  // fixture the way the panel tests do. A proper fixture belongs to the tablesheet work.
  if (entry.path.endsWith('.TableSheetPanel'))
    return [
      'Coverage',
      (() => {
        // Dynamic bundle namespace: describe only the constructor and members this fixture uses.
        const ns = GC as {
          Spread: {
            Sheets: {
              Workbook: new (
                host?: unknown,
                options?: object,
              ) => {
                dataManager: () => {
                  addTable: (
                    n: string,
                    o: object,
                  ) => { addView: (n: string, c: string[]) => object };
                };
                addSheetTab: (
                  i: number,
                  n: string,
                  t: unknown,
                ) => { setDataView: (v: object) => void };
              };
              SheetType: Record<string, unknown>;
            };
          };
        };
        const coverWb = new ns.Spread.Sheets.Workbook(undefined, {
          sheetCount: 0,
        });
        const coverView = coverWb
          .dataManager()
          .addTable('cov', { data: [{ a: 1 }] })
          .addView('CovView', ['a']);
        const coverSheet = coverWb.addSheetTab(
          0,
          'Cov',
          ns.Spread.Sheets.SheetType.tableSheet,
        );
        coverSheet.setDataView(coverView);
        return coverSheet;
      })(),
      document.createElement('div'),
    ];
  if (entry.path.endsWith('.TableSlicerData'))
    return [
      (() => {
        // The loaded distribution is untyped; this fixture needs its table collection.
        const WorkbookCtor = (
          GC as {
            Spread: {
              Sheets: {
                Workbook: new () => {
                  getActiveSheet: () => {
                    tables: {
                      add: (
                        n: string,
                        r: number,
                        c: number,
                        rr: number,
                        cc: number,
                      ) => void;
                      all: () => unknown[];
                    };
                  };
                };
              };
            };
          }
        ).Spread.Sheets.Workbook;
        const coverWb = new WorkbookCtor();
        const coverSheet = coverWb.getActiveSheet();
        coverSheet.tables.add('CoverageTable', 0, 0, 2, 1);
        return coverSheet.tables.all()[0];
      })(),
    ];
  if (
    entry.path.endsWith('.FormulaTextBox') ||
    entry.path.endsWith('.StatusBar')
  )
    return [document.createElement('div')];
  // The runtime Workbook constructor is not statically known for the NameBox fixture.
  if (entry.path.endsWith('.NameBox'))
    return [
      document.createElement('div'),
      new (
        GC as { Spread: { Sheets: { Workbook: new () => object } } }
      ).Spread.Sheets.Workbook(),
    ];
  return [undefined];
}
