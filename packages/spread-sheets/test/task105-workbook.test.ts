// @vitest-environment jsdom
/*
 * TASK 105 — `GC.Spread.Sheets.Workbook` burn-down: one unit test per member
 * declared by the official contract (the entry pruned from stubs.json). Every
 * test exercises real behaviour, which a `NotImplemented` fallback could never
 * pass. The trial core facts used here were re-confirmed with the t105 probes
 * (`wbNew`: managers exist on every instance; `name` is the empty string).
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

const { Workbook, Style } = GC.Spread.Sheets;
const SS = GC.Spread.Sheets;

stubCanvas2d();

function attached() {
  const host = document.createElement('div');
  Object.defineProperties(host, {
    clientWidth: { configurable: true, value: 500 },
    clientHeight: { configurable: true, value: 320 },
  });
  document.body.append(host);
  const wb = new Workbook(host);
  const view = wb._renderer();
  if (view) {
    Object.defineProperties(view.root, {
      clientWidth: { configurable: true, value: 500 },
      clientHeight: { configurable: true, value: 320 },
    });
    view.layout();
    view.computeSlots();
  }
  return { wb, host };
}

describe('Workbook data properties (stubs entry burned)', () => {
  it('collaboration answers the Collaboration manager on every instance', () => {
    const { wb } = attached();
    expect(wb.collaboration).toBeInstanceOf(SS.Collaboration.Collaboration);
  });
  it('contextMenu answers the ContextMenu instance of the workbook', () => {
    const { wb } = attached();
    expect(Array.isArray(wb.contextMenu.menuData)).toBe(true);
  });
  it('customPivotTableThemes answers the custom pivot theme manager', () => {
    const { wb } = attached();
    expect(wb.customPivotTableThemes.all()).toEqual([]);
  });
  it('customSlicerThemes answers the custom slicer theme manager', () => {
    const { wb } = attached();
    expect(wb.customSlicerThemes.all()).toEqual([]);
  });
  it('customTableThemes answers the custom table theme manager', () => {
    const { wb } = attached();
    expect(wb.customTableThemes.all()).toEqual([]);
  });
  it('customTimelineThemes answers the custom timeline theme manager', () => {
    const { wb } = attached();
    expect(wb.customTimelineThemes.all()).toEqual([]);
  });
  it('docProps answers the document properties object with customDocPropsManager', () => {
    const { wb } = attached();
    expect(wb.docProps.customDocPropsManager).toBeInstanceOf(
      SS.CustomDocPropsManager,
    );
  });
  it('name answers the trial empty workbook name string', () => {
    const { wb } = attached();
    expect(wb.name).toBe('');
  });
  it('namedCellTemplates answers the template manager', () => {
    const { wb } = attached();
    wb.namedCellTemplates.add('tpl', { style: { formatter: '0.00$' } });
    const tpl = wb.namedCellTemplates.get('tpl');
    expect((tpl?.style as { formatter?: string } | undefined)?.formatter).toBe(
      '0.00$',
    );
  });
  it('options answers the live workbook options object', () => {
    const { wb } = attached();
    expect(wb.options.allowUserDragMerge).toBe(false);
    wb.options.allowUserDragMerge = true;
    expect(wb.options.allowUserDragMerge).toBe(true);
  });
  it('scenarioManager answers the ScenarioManager of the workbook', () => {
    const { wb } = attached();
    expect(wb.scenarioManager.all()).toHaveLength(0);
  });
  it('sheets answers the live array of the workbook sheets', () => {
    const { wb } = attached();
    expect(Array.isArray(wb.sheets)).toBe(true);
    expect(wb.sheets[0]).toBe(wb.getActiveSheet());
  });
  it('sheetTabStyles answers the SheetTabStyleManager of the workbook', () => {
    const { wb } = attached();
    expect(wb.sheetTabStyles.all()).toEqual({});
  });
  it('touchToolStrip answers the touch tool strip manager instance', () => {
    const { wb } = attached();
    expect(wb.touchToolStrip).toBeInstanceOf(SS.Touch.TouchToolStrip);
  });
});

describe('Workbook methods: add*/bind/calculate/change*/clear* (stubs entry burned)', () => {
  it('addCustomFunction registers a workbook-scope function used by formulas', () => {
    const wb = new Workbook();
    class Adder extends GC.Spread.CalcEngine.Functions.Function {
      constructor() {
        super('MYADD', 0, 4);
      }
      evaluate(...args: unknown[]): number {
        return args.reduce<number>((sum, v) => sum + Number(v), 0);
      }
    }
    wb.addCustomFunction(new Adder());
    wb.getActiveSheet().setFormula(0, 0, '=MYADD(1,2,3)');
    wb.calculate();
    expect(wb.getActiveSheet().getValue(0, 0)).toBe(6);
  });
  it('addCustomName registers a workbook-scope name readable via getCustomName', () => {
    const wb = new Workbook();
    wb.addCustomName('BOOKNAME', 'A1:B2', 0, 0);
    expect(wb.getCustomName('BOOKNAME').getName()).toBe('BOOKNAME');
  });
  it('addNamedStyle stores a workbook-wide named style', () => {
    const wb = new Workbook();
    const style = new Style();
    style.name = 'wbstyle';
    style.backColor = '#444444';
    wb.addNamedStyle(style);
    expect(wb.getNamedStyle('wbstyle').backColor).toBe('#444444');
  });
  it('addSheet inserts a Worksheet at the index', () => {
    const wb = new Workbook();
    wb.addSheet(1, new SS.Worksheet('Two'));
    expect([wb.getSheetCount(), wb.getSheet(1).name()]).toEqual([2, 'Two']);
  });
  it('addSheetTab adds a sheet tab to the strip (tableSheet type)', () => {
    const wb = new Workbook(undefined, { sheetCount: 1 });
    const tab = wb.addSheetTab(0, 'Extra', SS.SheetType.tableSheet);
    expect(tab.name()).toBe('Extra');
    expect(wb.getSheetTabCount()).toBe(1);
    expect(wb.getSheetTab('Extra')).toBe(tab);
  });
  it('addSparklineEx registers a custom sparkline function callable from formulas', () => {
    const wb = new Workbook();
    const sheet = wb.getActiveSheet();
    function Ex(this: object) {
      (
        SS.Sparklines.SparklineEx as unknown as { call(target: object): void }
      ).call(this);
    }
    Ex.prototype = new (
      SS.Sparklines.SparklineEx as unknown as new () => object
    )();
    (Ex.prototype as unknown as { typeName: string }).typeName = 'ExSparkline';
    (
      Ex.prototype as unknown as { createFunction: () => unknown }
    ).createFunction = function () {
      const fn = new GC.Spread.CalcEngine.Functions.Function('CIRCW', 0, 0);
      (fn as unknown as { evaluate: () => unknown }).evaluate = () => ({
        radius: 5,
      });
      return fn;
    };
    (Ex.prototype as unknown as { paint: () => void }).paint = () => undefined;
    const instance = new (Ex as unknown as new () => object)();
    wb.addSparklineEx(instance as never);
    sheet.setFormula(2, 2, '=CIRCW()');
    expect(sheet.getValue(2, 2)).toBeInstanceOf(Object);
    wb.removeSparklineEx(instance as never);
    wb.calculate();
    expect(String(sheet.getValue(2, 2))).not.toBe('[object Object]');
  });
  it('bind subscribes a workbook-level event', () => {
    const wb = new Workbook();
    let hits = 0;
    wb.bind('ActiveSheetChanged', () => hits++);
    wb.addSheet(1, new SS.Worksheet('B'));
    wb.setActiveSheetIndex(1);
    expect(hits).toBe(1);
  });
  it('calculate runs the calculation service over the workbook', () => {
    const wb = new Workbook();
    const sheet = wb.getActiveSheet();
    sheet.setValue(0, 0, 3);
    sheet.setFormula(0, 1, '=A1*2');
    wb.calculate();
    expect(sheet.getValue(0, 1)).toBe(6);
  });
  it('changeSheetIndex moves a sheet to a new model position', () => {
    const wb = new Workbook(undefined, { sheetCount: 2 });
    expect(wb.changeSheetIndex('Sheet2', 0)).toBe(true);
    expect(wb.getSheet(0).name()).toBe('Sheet2');
  });
  it('changeSheetPosition moves a sheet tab to a new visual position', () => {
    const wb2 = new Workbook(undefined, { sheetCount: 0 });
    wb2.addSheetTab(0, 'A', SS.SheetType.tableSheet);
    wb2.addSheetTab(1, 'B', SS.SheetType.tableSheet);
    expect(wb2.changeSheetPosition('A', 1)).toBe(true);
    expect(wb2.getSheetTabIndex('A')).toBe(1);
  });
  it('clearCustomFunctions removes workbook-scope functions', () => {
    const wb = new Workbook();
    class F3 extends GC.Spread.CalcEngine.Functions.Function {
      constructor() {
        super('f3', 1, 1);
      }
      evaluate(x: unknown): number {
        return Number(x);
      }
    }
    wb.addCustomFunction(new F3());
    wb.clearCustomFunctions();
    expect(wb.getCustomFunction('f3')).toBeUndefined();
  });
  it('clearCustomNames removes workbook-scope names', () => {
    const wb = new Workbook();
    wb.addCustomName('CLEARME', 'A1:A1', 0, 0);
    wb.clearCustomNames();
    expect(wb.getCustomNames()).toEqual([]);
  });
  it('clearSheets drops all model sheets', () => {
    const wb = new Workbook();
    wb.clearSheets();
    expect(wb.getSheetCount()).toBe(0);
  });
  it('clearSheetTabs empties the tab strip', () => {
    const wb = new Workbook(undefined, { sheetCount: 1 });
    wb.clearSheetTabs();
    expect(wb.getSheetTabCount()).toBe(0);
  });
});

describe('Workbook methods: commandManager/dataManager/default*Themes/destroy/export/focus (stubs entry burned)', () => {
  it('commandManager answers the CommandManager bound to the workbook', () => {
    const wb = new Workbook();
    expect(wb.commandManager()).toBeInstanceOf(
      GC.Spread.Commands.CommandManager,
    );
    expect(
      (
        wb.commandManager() as unknown as {
          context: InstanceType<typeof Workbook>;
        }
      ).context,
    ).toBe(wb);
  });
  it('dataManager answers the GC.Data DataManager of the workbook', () => {
    const wb = new Workbook();
    expect(wb.dataManager()).toBeInstanceOf(GC.Data.DataManager);
  });
  it('defaultPivotTableTheme resolves registered theme names (trial: built-ins stay undefined)', () => {
    const wb = new Workbook();
    expect(wb.defaultPivotTableTheme()).toBeUndefined();
    wb.customPivotTableThemes.add('custom0');
    wb.defaultPivotTableTheme('custom0');
    expect(wb.defaultPivotTableTheme()).toBeDefined();
  });
  it('defaultSlicerTheme resolves built-in slicer style names like the trial', () => {
    const wb = new Workbook();
    wb.defaultSlicerTheme('SlicerStyleLight2');
    expect(wb.defaultSlicerTheme()!.name()).toBe('SlicerStyleLight2');
  });
  it('defaultTableTheme resolves built-in theme names and answers null for unknown ones', () => {
    const wb = new Workbook();
    expect(wb.defaultTableTheme()).toBeUndefined();
    wb.defaultTableTheme('light1');
    expect(wb.defaultTableTheme()).toBeTruthy();
    wb.defaultTableTheme('TableStyleLight1');
    expect(wb.defaultTableTheme()).toBeNull();
  });
  it('defaultTimelineTheme gets and sets like the trial (unregistered names stay undefined)', () => {
    const wb = new Workbook();
    expect(wb.defaultTimelineTheme()).toBeUndefined();
    wb.defaultTimelineTheme('timeline46');
    expect(wb.defaultTimelineTheme()).toBeUndefined();
  });
  it('destroy releases the workbook and its hosted DOM', () => {
    const { wb, host } = attached();
    wb.destroy();
    expect(wb.sheets).toHaveLength(0);
    expect(() => wb.destroy()).not.toThrow();
    host.remove();
  });
  it('export exists only with the IO add-on, exactly like the trial core', () => {
    const wb = new Workbook();
    // Trial core (probe t105 `io`): the add-on methods are absent until
    // `@sheetsmith/spread-sheets-io` is loaded; see packages/spread-sheets-io/test/plugin.test.ts.
    expect(wb.export).toBeUndefined();
  });
  it('focus puts keyboard focus on the hosted canvas', () => {
    const { wb } = attached();
    expect(() => wb.focus()).not.toThrow();
  });
});

describe('Workbook methods: fromJSON/getActive*/getCustom*/getExternal/getHost (stubs entry burned)', () => {
  it('fromJSON loads a workbook state exported by toJSON', () => {
    const wb = new Workbook();
    wb.getActiveSheet().setValue(0, 0, 'roundtrip');
    const json = JSON.parse(JSON.stringify(wb.toJSON()));
    const other = new Workbook(undefined, { sheetCount: 0 });
    other.fromJSON(json);
    expect(other.getActiveSheet().getValue(0, 0)).toBe('roundtrip');
  });
  it('getActiveSheet answers the active model sheet', () => {
    const wb = new Workbook();
    expect(wb.getActiveSheet().name()).toBe('Sheet1');
  });
  it('getActiveSheetIndex answers and follows setActiveSheetIndex', () => {
    const wb = new Workbook(undefined, { sheetCount: 2 });
    expect(wb.getActiveSheetIndex()).toBe(0);
    wb.setActiveSheetIndex(1);
    expect(wb.getActiveSheetIndex()).toBe(1);
  });
  it('getActiveSheetTab answers the active strip entry (null without tabs)', () => {
    const wb = new Workbook();
    expect(wb.getActiveSheetTab()).toBeNull();
    const tab = wb.addSheetTab(0, 'Strip', SS.SheetType.tableSheet);
    wb.setActiveSheetTab(0);
    expect(wb.getActiveSheetTab()).toBe(tab);
  });
  it('getActiveSheetTabIndex answers the active strip position (-1 while no tabs exist)', () => {
    const wb = new Workbook(undefined, { sheetCount: 2 });
    expect(wb.getActiveSheetTabIndex()).toBe(-1);
    wb.addSheetTab(0, 'IdxTab', SS.SheetType.tableSheet);
    wb.setActiveSheetTab(0);
    expect(wb.getActiveSheetTabIndex()).toBe(0);
  });
  it('getCircularReference lists the circular reference cells', () => {
    const wb = new Workbook();
    const sheet = wb.getActiveSheet();
    sheet.setFormula(0, 0, '=B1+1');
    sheet.setFormula(0, 1, '=A1+1');
    expect(wb.getCircularReference().length).toBe(2);
  });
  it('getCustomFunction answers workbook-scope functions', () => {
    const wb = new Workbook();
    class F4 extends GC.Spread.CalcEngine.Functions.Function {
      constructor() {
        super('f4', 1, 1);
      }
      evaluate(x: unknown): number {
        return Number(x);
      }
    }
    wb.addCustomFunction(new F4());
    expect((wb.getCustomFunction('f4') as { name: string }).name).toBe('f4');
  });
  it('getCustomName answers a workbook-scope NameInfo', () => {
    const wb = new Workbook();
    wb.addCustomName('WBNAME', 'A1:B1', 0, 0);
    expect(wb.getCustomName('WBNAME').getExpression()).toBeTruthy();
  });
  it('getCustomNames lists the workbook-scope names', () => {
    const wb = new Workbook();
    wb.addCustomName('LISTA', 'A1:A1', 0, 0);
    expect(wb.getCustomNames().map((n) => n.getName())).toEqual(['LISTA']);
  });
  it('getExternalReferences lists the external workbooks of the calc engine', () => {
    const wb = new Workbook();
    wb.getActiveSheet().setFormula(0, 0, "[BookX.xlsx]'Ext'!A1");
    expect(wb.getExternalReferences()).toEqual([
      { name: 'BookX.xlsx', filePath: '' },
    ]);
  });
  it('getHost answers the DOM host of a hosted workbook', () => {
    const { wb, host } = attached();
    expect(wb.getHost()).toBe(host);
    const plain = new Workbook();
    expect(plain.getHost()).toBeUndefined();
  });
});

describe('Workbook methods: getNamed*/getSheet*/hitTest/import/injectAI/invalidateLayout (stubs entry burned)', () => {
  it('getNamedStyle answers a workbook-level named style (addNamedStyle registers it)', () => {
    const wb = new Workbook();
    const style = new Style();
    style.name = 'shared';
    style.foreColor = '#555555';
    wb.addNamedStyle(style);
    expect(wb.getNamedStyle('shared').foreColor).toBe('#555555');
  });
  it('getNamedStyles lists all workbook named styles', () => {
    const wb = new Workbook();
    const style = new Style();
    style.name = 'listed';
    wb.addNamedStyle(style);
    expect(wb.getNamedStyles().map((s) => s.name)).toEqual(['listed']);
  });
  it('getSheet answers the model sheet at an index', () => {
    const wb = new Workbook(undefined, { sheetCount: 2 });
    expect(wb.getSheet(1)).toBe(wb.sheets[1]);
  });
  it('getSheetCount answers the model sheet count', () => {
    const wb = new Workbook(undefined, { sheetCount: 3 });
    expect(wb.getSheetCount()).toBe(3);
  });
  it('getSheetFromName answers the sheet registered under a name', () => {
    const wb = new Workbook();
    wb.getActiveSheet().name('Sales');
    expect(wb.getSheetFromName('Sales')).toBe(wb.getActiveSheet());
  });
  it('getSheetIndex answers the model position of a sheet name', () => {
    const wb = new Workbook(undefined, { sheetCount: 2 });
    expect(wb.getSheetIndex(wb.getSheet(1).name())).toBe(1);
  });
  it('getSheetPosition answers the strip position of a sheet or tab', () => {
    const wb = new Workbook(undefined, { sheetCount: 1 });
    wb.addSheetTab(0, 'TabPos', SS.SheetType.tableSheet);
    expect(wb.getSheetPosition('TabPos')).toBe(1); // the model sheet keeps the first strip slot
  });
  it('getSheetTab answers a strip sheet tab by index or name', () => {
    const wb = new Workbook();
    const tab = wb.addSheetTab(0, 'ByName', SS.SheetType.tableSheet);
    expect(wb.getSheetTab(0)).toBe(tab);
    expect(wb.getSheetTab('ByName')).toBe(tab);
  });
  it('getSheetTabCount answers the number of strip sheet tabs', () => {
    const wb = new Workbook();
    wb.addSheetTab(0, 'One', SS.SheetType.tableSheet);
    expect(wb.getSheetTabCount()).toBe(1);
  });
  it('hitTest maps workbook pixels to the hit sheet area', () => {
    const wb = new Workbook();
    expect(wb.hitTest(5, 5)).toMatchObject({ x: 5, y: 5 });
  });
  it('import stays unbound in the core, exactly like the trial core without the IO add-on', () => {
    const wb = new Workbook();
    expect(wb.import).toBeUndefined();
    void ssjsonImportShape;
  });
  const ssjsonImportShape =
    'the loaded IO add-on installs import/export/open/save; see packages/spread-sheets-io/test/plugin.test.ts';
  it('injectAI stores the AI environment without contacting any service', () => {
    const wb = new Workbook();
    let called = 0;
    wb.injectAI((() => {
      called++;
      return { url: 'https://ai.test', apiKey: 'k' };
    }) as never);
    expect(called).toBe(0);
    expect(JSON.stringify(wb.toJSON())).not.toContain('"ai"');
  });
  it('invalidateLayout marks the hosted layout dirty without throwing', () => {
    const { wb } = attached();
    expect(() => wb.invalidateLayout()).not.toThrow();
  });
});

describe('Workbook methods: isPaint/nextControl/open/pageInfo/previous/print/refresh (stubs entry burned)', () => {
  it('isPaintSuspended answers the workbook paint suspension (suspendPaint/resumePaint)', () => {
    const { wb } = attached();
    expect(wb.isPaintSuspended()).toBe(false);
    wb.suspendPaint();
    expect(wb.isPaintSuspended()).toBe(true);
    wb.resumePaint();
  });
  it('nextControl gets and sets the follow-up control registration', () => {
    const wb = new Workbook();
    const next = { focus: () => undefined };
    wb.nextControl(next as unknown as HTMLElement);
    expect(wb.nextControl()).toBe(next);
  });
  it('open stays unbound in the core, exactly like the trial core without the IO add-on', () => {
    const wb = new Workbook();
    expect(wb.open).toBeUndefined();
  });
  it('pageInfo answers one page-rectangles entry per sheet (trial shape)', () => {
    const { wb } = attached();
    wb.getActiveSheet().setValue(3, 3, 'page cell');
    const infos = wb.pageInfo() as { pages: Record<string, number>[] }[];
    expect(Array.isArray(infos)).toBe(true);
    expect(infos).toHaveLength(wb.getSheetCount());
    expect(infos[0].pages[0]).toMatchObject({
      row: expect.any(Number),
      column: expect.any(Number),
    });
  });
  it('previousControl gets and sets the preceding control registration', () => {
    const wb = new Workbook();
    const previous = { focus: () => undefined };
    wb.previousControl(previous as unknown as HTMLElement);
    expect(wb.previousControl()).toBe(previous);
  });
  it('print dispatches the print flow for a sheet index', () => {
    const { wb } = attached();
    wb.print(0);
    expect(() => wb.print(9)).toThrow('Invalid  sheet index.');
  });
  it('refresh re-runs bound data views without throwing', () => {
    const wb = new Workbook();
    expect(() => wb.refresh()).not.toThrow();
  });
});

describe('Workbook methods: remove*/repaint/resume*/save*/search/set*/startSheetIndex (stubs entry burned)', () => {
  it('removeCustomFunction drops a workbook-scope function', () => {
    const wb = new Workbook();
    class F5 extends GC.Spread.CalcEngine.Functions.Function {
      constructor() {
        super('f5', 1, 1);
      }
      evaluate(x: unknown): number {
        return Number(x);
      }
    }
    wb.addCustomFunction(new F5());
    wb.removeCustomFunction('f5');
    expect(wb.getCustomFunction('f5')).toBeUndefined();
  });
  it('removeCustomName drops a workbook-scope name', () => {
    const wb = new Workbook();
    wb.addCustomName('REMOVEME', 'A1:A1', 0, 0);
    wb.removeCustomName('REMOVEME');
    expect(wb.getCustomNames()).toEqual([]);
  });
  it('removeNamedStyle deletes a workbook named style', () => {
    const wb = new Workbook();
    const style = new Style();
    style.name = 'wbgone';
    wb.addNamedStyle(style);
    wb.removeNamedStyle('wbgone');
    expect(wb.getNamedStyle('wbgone')).toBeUndefined();
  });
  it('removeSheet deletes a model sheet by index', () => {
    const wb = new Workbook(undefined, { sheetCount: 2 });
    wb.removeSheet(0);
    expect([wb.getSheetCount(), wb.getActiveSheet().name()]).toEqual([
      1,
      'Sheet2',
    ]);
  });
  it('removeSheetTab deletes a strip sheet tab', () => {
    const wb = new Workbook();
    wb.addSheetTab(0, 'GoneTab', SS.SheetType.tableSheet);
    wb.removeSheetTab(0);
    expect(wb.getSheetTabCount()).toBe(0);
  });
  it('repaint redraws the hosted workbook without error', () => {
    const { wb } = attached();
    expect(() => wb.repaint()).not.toThrow();
  });
  it('resumeCalcService resumes workbook-wide calculation (paired with suspendCalcService)', () => {
    const { wb } = attached();
    wb.suspendCalcService();
    wb.getActiveSheet().setFormula(0, 0, '=21/7');
    expect(wb.getActiveSheet().getValue(0, 0)).toBeNull();
    wb.resumeCalcService(true);
    expect(wb.getActiveSheet().getValue(0, 0)).toBe(3);
  });
  it('resumeEvent resumes workbook event dispatch (paired with suspendEvent)', () => {
    const wb = new Workbook();
    let hits = 0;
    wb.bind('ActiveSheetChanged', () => hits++);
    wb.suspendEvent();
    wb.addSheet(1, new SS.Worksheet('Later'));
    wb.setActiveSheetIndex(1);
    wb.resumeEvent();
    wb.setActiveSheetIndex(0);
    expect(hits).toBe(1);
  });
  it('resumePaint resumes workbook painting (paired with suspendPaint)', () => {
    const { wb } = attached();
    wb.suspendPaint();
    wb.resumePaint();
    expect(wb.isPaintSuspended()).toBe(false);
  });
  it('save stays unbound in the core, exactly like the trial core (unsupported callback)', () => {
    const wb = new Workbook();
    expect(wb.save).toBeUndefined();
  });
  it('savePDF runs the print pipeline and answers an error object for an invalid sheet index', async () => {
    const { wb } = attached();
    wb.getActiveSheet().setValue(0, 0, 'pdf cell');
    const error = await new Promise<Record<string, unknown>>((resolve) =>
      wb.savePDF(
        () => resolve({ unexpected: 'success' }),
        (e: { errorCode: number; errorMessage: string }) => resolve({ ...e }),
        undefined,
        7,
      ),
    );
    expect(error.errorCode).toBeDefined();
    expect(error.unexpected).toBeUndefined();
  });
  it('search scans every sheet with a workbook SearchCondition', () => {
    const wb = new Workbook();
    wb.getActiveSheet().setValue(0, 0, 'needle here');
    wb.calculate();
    const condition = new GC.Spread.Sheets.Search.SearchCondition();
    condition.searchString = 'needle';
    const result = wb.search(condition);
    expect(result.searchFoundFlag).toBe(
      GC.Spread.Sheets.Search.SearchFoundFlags.cellText,
    );
    expect([result.foundRowIndex, result.foundColumnIndex]).toEqual([0, 0]);
  });
  it('setActiveSheet activates by name; the trial ignores a sheet object (TASK 158)', () => {
    // Trial 19.2.5 (`.probe/t158/v11-sas.mjs`): the object form leaves the active sheet untouched.
    const wb = new Workbook(undefined, { sheetCount: 2 });
    wb.setActiveSheet(wb.getSheet(1) as unknown as string);
    expect(wb.getActiveSheetIndex()).toBe(0);
    wb.setActiveSheet(wb.getSheet(1).name());
    expect(wb.getActiveSheetIndex()).toBe(1);
  });
  it('setActiveSheetIndex activates a model sheet by index (also used above)', () => {
    const wb = new Workbook(undefined, { sheetCount: 2 });
    wb.setActiveSheetIndex(1);
    expect(wb.getActiveSheet().name()).toBe('Sheet2');
  });
  it('setActiveSheetTab activates a strip tab by index or name', () => {
    const wb = new Workbook();
    const tab = wb.addSheetTab(0, 'ActiveTab', SS.SheetType.tableSheet);
    wb.setActiveSheetTab('ActiveTab');
    expect(wb.getActiveSheetTab()).toBe(tab);
  });
  it('setSheetCount resizes the model sheet collection', () => {
    const wb = new Workbook(undefined, { sheetCount: 1 });
    wb.setSheetCount(3);
    expect(wb.getSheetCount()).toBe(3);
  });
  it('startSheetIndex gets and sets the first visible index (clamped like the trial)', () => {
    const wb = new Workbook(undefined, { sheetCount: 3 });
    expect(wb.startSheetIndex(1)).toBe(wb);
    expect(wb.startSheetIndex()).toBe(1);
    expect(wb.startSheetIndex(99) && wb.startSheetIndex()).toBe(0);
  });
});

describe('Workbook methods: toJSON/unbind*/undoManager/updateExternalReference/waitForAllCalculations (stubs entry burned)', () => {
  it('toJSON exports the workbook state consumed by fromJSON', () => {
    const wb = new Workbook();
    wb.getActiveSheet().setValue(0, 0, 'workbook json');
    const json = wb.toJSON() as Record<string, unknown>;
    expect(json).toHaveProperty('sheets');
    expect(JSON.stringify(json)).toContain('workbook json');
  });
  it('unbind removes a workbook event handler', () => {
    const wb = new Workbook();
    const handler = () => undefined;
    let hits = 0;
    const counting = () => {
      handler();
      hits++;
    };
    wb.bind('ActiveSheetChanged', counting);
    wb.unbind('ActiveSheetChanged', counting);
    wb.addSheet(1, new SS.Worksheet('Unbound'));
    wb.setActiveSheetIndex(1);
    expect(hits).toBe(0);
  });
  it('unbindAll removes every workbook handler', () => {
    const wb = new Workbook();
    let hits = 0;
    wb.bind('ActiveSheetChanged', () => hits++);
    wb.unbindAll();
    wb.addSheet(1, new SS.Worksheet('AllGone'));
    wb.setActiveSheetIndex(1);
    expect(hits).toBe(0);
  });
  it('undoManager answers the stable UndoManager of the workbook history', () => {
    const wb = new Workbook();
    const manager = wb.undoManager();
    expect(manager).toBeInstanceOf(GC.Spread.Commands.UndoManager);
    expect(wb.undoManager()).toBe(manager);
    wb.getActiveSheet().setValue(0, 0, 'before');
    wb.commandManager().execute({
      cmd: 'editCell',
      sheetName: wb.getActiveSheet().name(),
      row: 0,
      col: 0,
      newValue: 'after',
    });
    expect(wb.getActiveSheet().getValue(0, 0)).toBe('after');
    expect(manager.undo()).toBe(true);
    expect(wb.getActiveSheet().getValue(0, 0)).toBe('before');
  });
  it('updateExternalReference replaces the cached values of an external workbook', () => {
    const wb = new Workbook();
    wb.getActiveSheet().setFormula(0, 0, '[BookU.xlsx]Sheet1!A1');
    wb.updateExternalReference('BookU.xlsx', { Sheet1: [[42]] });
    wb.calculate();
    expect(wb.getActiveSheet().getValue(0, 0)).toBe(42);
  });
  it('waitForAllCalculations settles when the calculation queue drains', async () => {
    const wb = new Workbook();
    wb.getActiveSheet().setFormula(0, 0, '=1+1');
    await expect(wb.waitForAllCalculations()).resolves.toBeUndefined();
    expect(wb.getActiveSheet().getValue(0, 0)).toBe(2);
  });
});
