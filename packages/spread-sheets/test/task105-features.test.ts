// @vitest-environment jsdom
/*
 * TASK 105 — remaining stub-entry burn-down: one unit test per member that no
 * earlier test exercised (the audit kept `.probe/t105/stubs-before.json`).
 * Trial semantics were measured black-box on the official 19.2.5 page
 * (`apps/designer-compare ?side=official`, probes under `.probe/t105/`).
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { ReportSheet as ReportSheetC } from '../lib/report/index.ts';

const SS = GC.Spread.Sheets;

// ---------------------------------------------------------------- GC.Spread.Sheets.Events
// Enum members declared by the contract but never bound in the earlier suite;
// each answers its own name as a bindable event string (trial probe pairs).
const UNCOVERED_EVENTS = [
  'BeforePrint',
  'CalculationProgress',
  'CellClick',
  'CellDoubleClick',
  'ClipboardChanged',
  'ClipboardChanging',
  'ClipboardPasted',
  'ClipboardPasting',
  'CollaborationEndRedo',
  'CollaborationEndUndo',
  'CollaborationStartRedo',
  'CollaborationStartUndo',
  'ColumnChanged',
  'ColumnChanging',
  'ColumnWidthChanging',
  'DataFetchCompleted',
  'DragDropBlock',
  'DragDropBlockCompleted',
  'DragFillBlock',
  'DragFillBlockCompleted',
  'DragMerged',
  'DragMerging',
  'EditEnding',
  'EditorStatusChanged',
  'EditStarting',
  'FloatingObjectLoaded',
  'FloatingObjectRemoved',
  'FloatingObjectRemoving',
  'FormControlButtonClicked',
  'FormControlValueChanged',
  'InvalidOperation',
  'LeftColumnChanged',
  'PermissionChanged',
  'PictureChanged',
  'PictureSelectionChanged',
  'PivotTableChanging',
  'RangeFilterCleared',
  'RangeFilterClearing',
  'RangeGroupStateChanged',
  'RangeGroupStateChanging',
  'ReportGenerationStageChanged',
  'ReportSheetDataChanged',
  'ReportSheetDataChanging',
  'ReportSheetRecordsSubmitted',
  'ReportSheetRecordsSubmitting',
  'RowChanging',
  'RowHeightChanging',
  'RowOperation',
  'ShapeChanged',
  'ShapeRemoved',
  'ShapeRemoving',
  'ShapeSelectionChanged',
  'SheetChanged',
  'SheetMoved',
  'SheetMoving',
  'SheetNameChanged',
  'SheetNameChanging',
  'SheetTabClick',
  'SheetTabDoubleClick',
  'SparklineChanged',
  'TableColumnsChanged',
  'TableFilterCleared',
  'TableFilterClearing',
  'TableFiltered',
  'TableFiltering',
  'TableResized',
  'TableResizing',
  'TableSheetFilterCleared',
  'TableSheetFilterClearing',
  'TableSheetFiltered',
  'TableSheetFiltering',
  'TableSheetSortCleared',
  'TableSheetSortClearing',
  'TableSheetSorted',
  'TableSheetSorting',
  'TopRowChanged',
  'UserFormulaEntered',
  'UserMentioning',
  'ViewZoomed',
  'ViewZooming',
];
describe('GC.Spread.Sheets.Events enum members (stubs entry burned)', () => {
  for (const name of UNCOVERED_EVENTS)
    it(`${name} answers the bindable event constant`, () => {
      expect((SS.Events as unknown as Record<string, string>)[name]).toBe(name);
    });
  it('constants bind and unbind on a workbook', () => {
    const wb = new SS.Workbook(undefined, { sheetCount: 1 });
    let fired = 0;
    const handler = () => fired++;
    wb.bind(SS.Events.CellClick, handler);
    wb.unbind(SS.Events.CellClick, handler);
    wb.getActiveSheet().setValue(0, 0, 1);
    expect(fired).toBe(0);
    wb.destroy();
  });
});

// ---------------------------------------------------------------- GC.Spread.Common
describe('GC.Spread.Common.CultureInfo.TextFormat (stubs entry burned)', () => {
  it('answers the trial line-breaking defaults as an own data field', () => {
    const culture = new GC.Spread.Common.CultureInfo();
    expect(culture.TextFormat).toEqual({ lineBreakingChar: [' ', '-'] });
    expect(Object.prototype.hasOwnProperty.call(culture, 'TextFormat')).toBe(
      true,
    );
  });
  it('is overwritable like the other culture fields (trial: members can be overwritten)', () => {
    const culture = new GC.Spread.Common.CultureInfo();
    culture.TextFormat = { lineBreakingChar: ['-'] };
    expect(culture.TextFormat).toEqual({ lineBreakingChar: ['-'] });
  });
});

describe('GC.Spread.Common.Events (stubs entry burned)', () => {
  it('answers the single CurrentUserChanged enum member (trial probe)', () => {
    const Events = GC.Spread.Common.Events as unknown as Record<string, string>;
    expect(Events.CurrentUserChanged).toBe('CurrentUserChanged');
    expect(
      Object.keys(Events).filter((key) => key === 'CurrentUserChanged'),
    ).toEqual(['CurrentUserChanged']);
  });
});

describe('GC.Spread.Common.UserManager.configure (stubs entry burned)', () => {
  it('installs custom user providers consumed by get (trial probe)', async () => {
    const UM = GC.Spread.Common.UserManager;
    UM.configure({
      get: (id: string) => Promise.resolve({ id, name: `Custom ${id}` }),
      search: (query: string) =>
        Promise.resolve([{ id: 'f1', name: `Found ${query}` }]),
    });
    const user = await UM.get('u42');
    expect(user).toMatchObject({ id: 'u42', name: 'Custom u42' });
    const found = await UM.get('zz2');
    expect(found).toMatchObject({ id: 'zz2', name: 'Custom zz2' });
    // restore the built-in lookup behaviour for later tests in this file
    UM.configure({ get: undefined as never, search: undefined as never });
  });
  it('current()/current(id) round-trips the identity after configure (trial probe)', () => {
    const UM = GC.Spread.Common.UserManager;
    const before = UM.current();
    expect(typeof before).toBe('string');
    expect(UM.current('configured-user')).toBe('configured-user');
    expect(UM.current()).toBe('configured-user');
    void before;
  });
});

// ---------------------------------------------------------------- CellBindingSource
describe('GC.Spread.Sheets.Bindings.CellBindingSource.activeRecordIndex (stubs entry burned)', () => {
  it('answers 0 for a fresh source and the index passed to the constructor (trial probe)', () => {
    const records = [{ a: 1 }, { a: 2 }, { a: 3 }];
    expect(new SS.Bindings.CellBindingSource(records).activeRecordIndex()).toBe(
      0,
    );
    expect(
      new SS.Bindings.CellBindingSource(records, 2).activeRecordIndex(),
    ).toBe(2);
  });
  it('sets the active record index and answers it back (trial probe)', () => {
    const source = new SS.Bindings.CellBindingSource(
      [{ a: 1 }, { a: 2 }, { a: 3 }],
      2,
    );
    expect(source.activeRecordIndex(1)).toBe(1);
    expect(source.activeRecordIndex()).toBe(1);
  });
});

// ---------------------------------------------------------------- ThemeFont
describe('ThemeFont East-Asian and script-typeface accessors (stubs entry burned)', () => {
  const office = () =>
    SS.ThemeFonts.Office as InstanceType<typeof SS.ThemeFont>;
  it('bodyEastAsianFont/headingEastAsianFont answer undefined for the built-in Office font (trial probe)', () => {
    expect(office().bodyEastAsianFont()).toBeUndefined();
    expect(office().headingEastAsianFont()).toBeUndefined();
  });
  it('the East-Asian accessors set fluently and round-trip (trial probe)', () => {
    const custom = new SS.Theme('probe-fonts').font() as InstanceType<
      typeof SS.ThemeFont
    >;
    expect(custom.bodyEastAsianFont('MS Gothic')).toBe(custom);
    expect(custom.bodyEastAsianFont()).toBe('MS Gothic');
    expect(custom.headingEastAsianFont('MS Mincho')).toBe(custom);
    expect(custom.headingEastAsianFont()).toBe('MS Mincho');
  });
  it('bodyFontScriptTypeface/headingFontScriptTypeface answer the built-in tables and undefined for unknown scripts (trial probe)', () => {
    expect(office().bodyFontScriptTypeface('Jpan')).toBe('游ゴシック');
    expect(office().headingFontScriptTypeface('Hans')).toBe('宋体');
    expect(office().bodyFontScriptTypeface('Zzzz')).toBeUndefined();
  });
  it('the script accessors set fluently and round-trip', () => {
    const custom = new SS.Theme('probe-script').font() as InstanceType<
      typeof SS.ThemeFont
    >;
    expect(custom.bodyFontScriptTypeface('Hans', 'FangSong')).toBe(custom);
    expect(custom.bodyFontScriptTypeface('Hans')).toBe('FangSong');
    expect(custom.headingFontScriptTypeface('Jpan', 'Klee')).toBe(custom);
    expect(custom.headingFontScriptTypeface('Jpan')).toBe('Klee');
  });
});

// ---------------------------------------------------------------- Filter members
function filteredSheet(): {
  sheet: InstanceType<typeof SS.Worksheet>;
  rf: InstanceType<typeof SS.Filter.HideRowFilter>;
} {
  const sheet = new SS.Workbook(undefined, { sheetCount: 1 }).getActiveSheet();
  (
    [
      ['Num', 'Label'],
      [1, 'n1'],
      [2, 'n2'],
      [3, 'n3'],
      [4, 'n4'],
    ] as unknown[][]
  ).forEach((row, r) => row.forEach((v, c) => sheet.setValue(r, c, v)));
  const rf = new SS.Filter.HideRowFilter(new SS.Range(1, 0, 4, 2));
  sheet.rowFilter(rf);
  return { sheet, rf };
}
const numberCondition = (expected: number) =>
  new SS.ConditionalFormatting.Condition(
    SS.ConditionalFormatting.ConditionType.numberCondition,
    {
      compareType:
        SS.ConditionalFormatting.GeneralComparisonOperators.greaterThan,
      expected,
    },
  );
describe('Filter.HideRowFilter.filterDialogVisibleInfo (stubs entry burned)', () => {
  it('answers all-visible defaults and sets fluently (trial probe)', () => {
    const { rf } = filteredSheet();
    expect(rf.filterDialogVisibleInfo()).toEqual({
      sortByValue: true,
      sortByColor: true,
      filterByColor: true,
      filterByValue: true,
      listFilterArea: true,
    });
    expect(rf.filterDialogVisibleInfo({ filterByValue: false })).toBe(rf);
    expect(
      (rf.filterDialogVisibleInfo() as { filterByValue?: boolean })
        .filterByValue,
    ).toBe(false);
  });
});
describe('Filter.RowFilterBase members (stubs entry burned)', () => {
  it('extendedRange answers the filter range as a Range record (trial probe [1,0,4,2])', () => {
    const { rf } = filteredSheet();
    const range = rf.extendedRange!;
    expect([range.row, range.col, range.rowCount, range.colCount]).toEqual([
      1, 0, 4, 2,
    ]);
  });
  it('getFilteredItems answers the active conditions after filter (trial probe: 0 then 1)', () => {
    const { rf } = filteredSheet();
    expect(rf.getFilteredItems().length).toBe(0);
    rf.addFilterItem(0, numberCondition(1));
    rf.filter();
    expect(rf.getFilteredItems().length).toBe(1);
  });
  it('removeFilterItems releases the column and restores row visibility (trial probe)', () => {
    const { sheet, rf } = filteredSheet();
    rf.addFilterItem(0, numberCondition(2));
    rf.filter();
    expect(sheet.getRowVisible(1)).toBe(false);
    rf.removeFilterItems(0);
    expect([1, 2, 3, 4].map((r) => sheet.getRowVisible(r))).toEqual([
      true,
      true,
      true,
      true,
    ]);
    expect(rf.getFilteredItems().length).toBe(0);
  });
  it('sortColumn sorts the filter data rows down and up (trial probe [4,3,2,1] / [1,2,3,4])', () => {
    const { sheet, rf } = filteredSheet();
    rf.sortColumn(0, false);
    expect([1, 2, 3, 4].map((r) => sheet.getValue(r, 0))).toEqual([4, 3, 2, 1]);
    rf.sortColumn(0, true);
    expect([1, 2, 3, 4].map((r) => sheet.getValue(r, 0))).toEqual([1, 2, 3, 4]);
  });
  it('onFilter is the overridable filter-action hook: it sees filter and unfilter args and owns row hiding (trial probe)', () => {
    class HookFilter extends SS.Filter.HideRowFilter {
      log: { action: number; filteredOutRows: number[]; columns: number[] }[] =
        [];
      onFilter(args: {
        action: number;
        filteredOutRows: number[];
        columns: number[];
      }): void {
        this.log.push({
          action: args.action,
          filteredOutRows: args.filteredOutRows,
          columns: args.columns,
        });
      }
    }
    const sheet = new SS.Workbook(undefined, {
      sheetCount: 1,
    }).getActiveSheet();
    (
      [
        ['Num', 'Label'],
        [1, 'n1'],
        [2, 'n2'],
        [3, 'n3'],
        [4, 'n4'],
      ] as unknown[][]
    ).forEach((row, r) => row.forEach((v, c) => sheet.setValue(r, c, v)));
    const rf = new HookFilter(new SS.Range(1, 0, 4, 2));
    sheet.rowFilter(rf);
    rf.addFilterItem(0, numberCondition(1));
    rf.filter();
    expect(rf.log[0]).toEqual({
      action: SS.Filter.FilterActionType.filter,
      filteredOutRows: [1],
      columns: [0],
    });
    // the replaced hook opts out of hiding - rows stay visible (trial probe `row0Visible true`)
    expect([1, 2, 3, 4].map((r) => sheet.getRowVisible(r))).toEqual([
      true,
      true,
      true,
      true,
    ]);
    rf.unfilter(0);
    expect(rf.log[1]).toEqual({
      action: SS.Filter.FilterActionType.unfilter,
      filteredOutRows: [],
      columns: [0],
    });
  });
  it('openFilterDialog is overridable and receives the filter-button hit info', () => {
    class DialogFilter extends SS.Filter.HideRowFilter {
      hits: [number, number][] = [];
      openFilterDialog(hit: {
        row: number;
        col: number;
        x?: number;
        y?: number;
      }): void {
        this.hits.push([hit.row, hit.col]);
      }
    }
    const sheet = new SS.Workbook(undefined, {
      sheetCount: 1,
    }).getActiveSheet();
    const rf = new DialogFilter(new SS.Range(1, 0, 4, 2));
    sheet.rowFilter(rf);
    rf.openFilterDialog({ row: 0, col: 1, x: 10, y: 10 });
    expect(rf.hits).toEqual([[0, 1]]);
  });
});

// ---------------------------------------------------------------- Outlines.Outline
describe('Outlines.Outline.suspendAdding / resumeAdding (stubs entry burned)', () => {
  const levels = (
    outline: InstanceType<typeof SS.Outlines.Outline>,
    count: number,
  ) => Array.from({ length: count }, (_, r) => outline.getLevel(r));
  it('while adding is active, rows inserted inside or just past a group join it (trial probe)', () => {
    const sheet = new SS.Workbook(undefined, {
      sheetCount: 1,
    }).getActiveSheet();
    const outline = sheet.rowOutlines;
    outline.group(2, 2);
    expect(levels(outline, 5)).toEqual([-1, -1, 0, 0, -1]);
    sheet.addRows(3, 1);
    expect(levels(outline, 6)).toEqual([-1, -1, 0, 0, 0, -1]);
  });
  it('suspendAdding stops that inheritance: the inserted row stays ungrouped (trial probe)', () => {
    const sheet = new SS.Workbook(undefined, {
      sheetCount: 1,
    }).getActiveSheet();
    const outline = sheet.rowOutlines;
    outline.group(2, 2);
    outline.suspendAdding();
    sheet.addRows(3, 1);
    expect(levels(outline, 6)).toEqual([-1, -1, 0, -1, 0, -1]);
    outline.resumeAdding();
    sheet.addRows(3, 1);
    expect(levels(outline, 7)).toEqual([-1, -1, 0, 0, -1, 0, -1]);
  });
  it('suspendAdding does not disable group() itself (trial probe)', () => {
    const sheet = new SS.Workbook(undefined, {
      sheetCount: 1,
    }).getActiveSheet();
    const outline = sheet.rowOutlines;
    outline.suspendAdding();
    outline.group(1, 3);
    expect(levels(outline, 5)).toEqual([-1, 0, 0, 0, -1]);
  });
});

// ---------------------------------------------------------------- FormulaTextBox
describe('FormulaTextBox.autoComplete / showHelp (stubs entries burned)', () => {
  it('answer true by default and round-trip settings (trial probe)', () => {
    const host = document.createElement('div');
    document.body.appendChild(host);
    const ftb = new SS.FormulaTextBox.FormulaTextBox(host);
    try {
      expect(ftb.autoComplete()).toBe(true);
      expect(ftb.showHelp()).toBe(true);
      ftb.autoComplete(false);
      ftb.showHelp(false);
      expect(ftb.autoComplete()).toBe(false);
      expect(ftb.showHelp()).toBe(false);
    } finally {
      ftb.destroy();
      host.remove();
    }
  });
});

// ---------------------------------------------------------------- Formatter.FormatterBase
describe('GC.Spread.Formatter.FormatterBase members (stubs entry burned)', () => {
  const F = GC.Spread.Formatter;
  it('the base answers an empty typeName and formats/parses nothing (trial probe)', () => {
    const fb = new F.FormatterBase();
    expect(fb.typeName).toBe('');
    expect(fb.format(123)).toBeNull();
    expect(fb.parse('abc')).toBeNull();
    expect(fb.toJSON()).toEqual({ typeName: '' });
    expect(fb.formatString()).toBeUndefined();
  });
  it('the constructor stores format and culture; formatString ignores arguments (trial probe)', () => {
    const fb = new F.FormatterBase('0.00', 'en-US');
    expect(fb.formatString()).toBe('0.00');
    expect(fb.formatString('x')).toBe('0.00');
    expect(fb.toJSON()).toEqual({
      formatCached: '0.00',
      cultureName: 'en-US',
      typeName: '',
    });
  });
  it('fromJSON copies fields onto the instance and toJSON serialises them back (trial probe)', () => {
    const fb = new F.FormatterBase('0.00', 'en-US');
    fb.fromJSON({ typeName: 'mine', extra: 7 });
    expect(fb.typeName).toBe('mine');
    expect(fb.toJSON()).toEqual({
      formatCached: '0.00',
      cultureName: 'en-US',
      typeName: 'mine',
      extra: 7,
    });
  });
  it('the documented function-subclass pattern builds on the base (trial probe)', () => {
    function MyFormatter(this: Record<string, unknown>, format?: string): void {
      (
        F.FormatterBase as unknown as { apply(t: unknown, a: unknown[]): void }
      ).apply(this, [format]);
    }
    MyFormatter.prototype = new F.FormatterBase();
    (MyFormatter.prototype as { format?: (o: unknown) => string }).format = (
      o,
    ) => `FMT:${o}`;
    const mf = new (
      MyFormatter as unknown as new (f?: string) => {
        typeName: string;
        format(o: unknown): string;
      }
    )('gen');
    expect(mf.typeName).toBe('');
    expect(mf.format(5)).toBe('FMT:5');
    expect(mf instanceof F.FormatterBase).toBe(true);
  });
  it('GeneralFormatter serialises formatCached + customerCultureName and formats/parses (trial probe)', () => {
    const gf = new F.GeneralFormatter('#,##0', 'en-US');
    expect(gf.toJSON()).toEqual({
      formatCached: '#,##0',
      customerCultureName: 'en-US',
    });
    expect(gf.formatString()).toBe('#,##0');
    expect(gf.formatString('0.0')).toBe(gf);
    expect(gf.formatString()).toBe('0.0');
    expect(gf.format(3.14159)).toBe('3.1');
    expect(gf.parse('3.14')).toBe(3.14);
  });
});

// ---------------------------------------------------------------- Report members
describe('ReportSheet template/regeneration members (stubs entries burned)', () => {
  async function report(): Promise<InstanceType<typeof ReportSheetC>> {
    const workbook = new SS.Workbook(undefined, { sheetCount: 0 });
    const table = workbook.dataManager().addTable('T', {
      data: [
        { region: 'East', city: 'A' },
        { region: 'West', city: 'B' },
      ],
    });
    await table.fetch();
    return workbook.addSheetTab(0, 'Report', 3) as unknown as InstanceType<
      typeof ReportSheetC
    >;
  }
  it('loadTemplate installs a template-sheet JSON and refresh renders it (trial probe)', async () => {
    const sheet = await report();
    sheet.loadTemplate({
      data: {
        dataTable: {
          '0': { '0': { bindingPath: { type: 'List', binding: 'T[region]' } } },
        },
      },
    });
    expect(sheet.getTemplate().getTemplateCell(0, 0)).toEqual({
      type: 'List',
      binding: 'T[region]',
    });
    expect(sheet.getRange().rowCount).toBe(2);
  });
  it('loadTemplateAsync resolves after the template is installed (trial probe)', async () => {
    const sheet = await report();
    await sheet.loadTemplateAsync({
      data: {
        dataTable: {
          '0': {
            '0': { bindingPath: { type: 'Group', binding: 'T[region]' } },
          },
        },
      },
    });
    expect(sheet.getTemplate().getTemplateCell(0, 0)).toEqual({
      type: 'Group',
      binding: 'T[region]',
    });
    expect(sheet.getRange().rowCount).toBe(2);
  });
  it('regenerateReport / refreshAsync / regenerateReportAsync re-render the current template (trial probe)', async () => {
    const sheet = await report();
    sheet
      .getTemplate()
      .setTemplateCell(0, 0, { type: 'Group', binding: 'T[region]' });
    sheet.refresh();
    expect(sheet.getRange().rowCount).toBe(2);
    sheet.regenerateReport();
    expect(sheet.getRange().rowCount).toBe(2);
    await sheet.refreshAsync();
    expect(sheet.getRange().rowCount).toBe(2);
    await sheet.regenerateReportAsync();
    expect(sheet.getRange().rowCount).toBe(2);
  });
  it('renderMode defaults to Preview; setRenderModeAsync applies valid modes and ignores invalid ones (trial probe)', async () => {
    const sheet = await report();
    expect(sheet.renderMode()).toBe('Preview');
    await sheet.setRenderModeAsync('Design');
    expect(sheet.renderMode()).toBe('Design');
    await sheet.setRenderModeAsync('Bogus' as never);
    expect(sheet.renderMode()).toBe('Design');
    expect(sheet.renderMode('PaginatedPreview')).toBe('PaginatedPreview');
  });
});

describe('TemplateSheet settings members (stubs entry burned)', () => {
  it('pagination/layout/dataEntry round-trip the stored records; fresh answers undefined (trial probe)', async () => {
    const workbook = new SS.Workbook(undefined, { sheetCount: 0 });
    workbook.dataManager().addTable('T', { data: [{ a: 'x' }] });
    const sheet = workbook.addSheetTab(
      0,
      'Report',
      3,
    ) as unknown as InstanceType<typeof ReportSheetC>;
    const t = sheet.getTemplate();
    expect(t.getPaginationSetting()).toBeUndefined();
    expect(t.getLayoutSetting()).toBeUndefined();
    expect(t.getDataEntrySetting()).toBeUndefined();
    t.setPaginationSetting({ titleRow: { start: 0, end: 0 } });
    expect(t.getPaginationSetting()).toEqual({
      titleRow: { start: 0, end: 0 },
    });
    t.setLayoutSetting({ type: 'RowLayout', dataRange: 'A1:C3', rowCount: 2 });
    expect(t.getLayoutSetting()).toEqual({
      type: 'RowLayout',
      dataRange: 'A1:C3',
      rowCount: 2,
    });
    t.setDataEntrySetting([
      {
        name: 'rw',
        tableName: 'T',
        fields: [{ dbColumnName: 'a', formula: 'a', isPrimary: true }],
      },
    ]);
    expect(t.getDataEntrySetting()).toEqual([
      {
        name: 'rw',
        tableName: 'T',
        fields: [{ dbColumnName: 'a', formula: 'a', isPrimary: true }],
      },
    ]);
  });
  it('getTemplateCell answers the stored cell record and undefined for empty slots', async () => {
    const workbook = new SS.Workbook(undefined, { sheetCount: 0 });
    workbook.dataManager().addTable('T', { data: [{ a: 'x' }] });
    const t = (
      workbook.addSheetTab(0, 'Report', 3) as unknown as InstanceType<
        typeof ReportSheetC
      >
    ).getTemplate();
    t.setTemplateCell(0, 0, { type: 'List', binding: 'T[a]' });
    expect(t.getTemplateCell(0, 0)).toEqual({ type: 'List', binding: 'T[a]' });
    expect(t.getTemplateCell(5, 5)).toBeUndefined();
  });
  it('a standalone TemplateSheet is a Worksheet with its own name and template cells (trial probe)', () => {
    const t = new GC.Spread.Report.TemplateSheet('standalone');
    expect(t).toBeInstanceOf(SS.Worksheet);
    expect(t.name()).toBe('standalone');
    t.setTemplateCell(0, 0, { type: 'List', binding: 'X[a]' });
    expect(t.getTemplateCell(0, 0)).toEqual({ type: 'List', binding: 'X[a]' });
  });
});

// ---------------------------------------------------------------- CustomThemeManagerBase
describe('CustomThemeManagerBase and the workbook theme managers (stubs entry burned)', () => {
  it('direct construction fails inside the trial bookkeeping (trial probe)', () => {
    const wb = new SS.Workbook(undefined, { sheetCount: 1 });
    expect(() => new SS.CustomThemeManagerBase(wb)).toThrow(TypeError);
  });
  it('customTableThemes extends the base and round-trips named, object and plain-name themes (trial probe)', () => {
    const wb = new SS.Workbook(undefined, { sheetCount: 1 });
    const c = wb.customTableThemes;
    expect(c).toBeInstanceOf(SS.CustomThemeManagerBase);
    expect(c.all()).toEqual([]);
    const theme = new SS.Tables.TableTheme();
    theme.name('mine');
    expect(c.add(theme)).toBe(theme);
    expect(c.get('MINE')?.name()).toBe('mine');
    expect(c.add(theme)).toBeUndefined(); // duplicate names are rejected (trial probe)
    expect(c.add('plain')).toBeInstanceOf(SS.Tables.TableTheme);
    expect(
      c
        .all()
        .map((x) => x.name())
        .sort(),
    ).toEqual(['mine', 'plain']);
    const renamed = new SS.Tables.TableTheme();
    renamed.name('renamed');
    c.update('mine', renamed);
    expect(
      c
        .all()
        .map((x) => x.name())
        .sort(),
    ).toEqual(['plain', 'renamed']);
    expect(c.get('mine')).toBeUndefined();
    c.remove('plain');
    c.remove('renamed');
    expect(c.all()).toEqual([]);
  });
  it('customPivotTableThemes is a CustomThemeManagerBase too (trial probe)', () => {
    const wb = new SS.Workbook(undefined, { sheetCount: 1 });
    const p = wb.customPivotTableThemes;
    expect(p).toBeInstanceOf(SS.CustomThemeManagerBase);
    expect(p.all()).toEqual([]);
    const theme = p.add('custom0');
    expect(theme?.name()).toBe('custom0');
    expect(p.get('Custom0')).toBe(theme);
    p.remove('custom0');
    expect(p.all()).toEqual([]);
  });
});

// ---------------------------------------------------------------- NamedCellTemplatesManager
describe('NamedCellTemplates.NamedCellTemplatesManager members (stubs entry burned)', () => {
  it('the workbook property answers the manager; empty answers (trial probe)', () => {
    const wb = new SS.Workbook(undefined, { sheetCount: 1 });
    const m = wb.namedCellTemplates;
    expect(m).toBeInstanceOf(SS.NamedCellTemplates.NamedCellTemplatesManager);
    expect(m.all()).toEqual([]);
    expect(m.get('nope')).toBeNull();
    expect(m.has('nope')).toBe(false);
    expect(m.remove('nope')).toBeNull();
  });
  it('add/get/all keep the template name; re-adding the same name overwrites (trial probe)', () => {
    const wb = new SS.Workbook(undefined, { sheetCount: 1 });
    const m = wb.namedCellTemplates;
    m.add('t1', { style: { backColor: '#111111' } });
    m.add('t1', { style: { backColor: '#222222' } });
    expect(m.all().length).toBe(1);
    expect(m.get('t1')?.style).toEqual({ backColor: '#222222' });
    expect(m.has('t1')).toBe(true);
    m.clear();
    expect([m.all(), m.has('t1')]).toEqual([[], false]);
  });
  it('createFromCell captures the cell style; the style:false option stores only the name (trial probe)', () => {
    const wb = new SS.Workbook(undefined, { sheetCount: 1 });
    const sheet = wb.getActiveSheet();
    const m = wb.namedCellTemplates;
    sheet.setValue(2, 2, 5);
    sheet.setFormatter(2, 2, '0.00');
    m.createFromCell('cc', sheet, 2, 2);
    const captured = m.get('cc');
    expect(Object.keys(captured ?? {}).sort()).toEqual(['name', 'style']);
    expect((captured?.style as { formatter?: string })?.formatter).toBe('0.00');
    m.createFromCell('cc2', sheet, 2, 2, { style: false });
    expect(Object.keys(m.get('cc2') ?? {})).toEqual(['name']);
  });
  it('a standalone manager starts empty and remove returns the stored template (trial probe)', () => {
    const m = new SS.NamedCellTemplates.NamedCellTemplatesManager();
    expect(m.all()).toEqual([]);
    m.add('x1', { style: '#f00' });
    expect(m.remove('x1')?.style).toBe('#f00');
    expect(m.all()).toEqual([]);
  });
});

// ---------------------------------------------------------------- interface namespaces
describe('interface namespace containers answer their runtime members (stubs entries burned)', () => {
  it('GC.Spread.Sheets.Hyperlink answers the target-type enum', () => {
    expect(typeof SS.Hyperlink).toBe('object');
    expect(SS.Hyperlink.HyperlinkTargetType).toBeDefined();
  });
  it('GC.Spread.Sheets.NamedCellTemplates answers the manager class', () => {
    expect(typeof SS.NamedCellTemplates).toBe('object');
    expect(typeof SS.NamedCellTemplates.NamedCellTemplatesManager).toBe(
      'function',
    );
  });
});
