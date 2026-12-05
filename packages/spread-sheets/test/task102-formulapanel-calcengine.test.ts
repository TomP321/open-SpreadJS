// @vitest-environment jsdom
/*
 * TASK 102 — FormulaPanel and CalcEngine burn-down: one unit test per member declared for
 * GC.Spread.Sheets.FormulaPanel (FormulaEditor 8, Commands 6, findControl) and for the
 * calc-engine namespaces GC.Spread.Sheets.CalcEngine (8 functions) and GC.Spread.CalcEngine
 * (AsyncEvaluateContext, CalcArray, CalcError, ExcelCompatibleCalcMode, Expression,
 * Functions.Function 16, Functions.AsyncFunction 4, the global function registry, LanguagePackages).
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import {
  Commands,
  FormulaEditor,
  findControl,
} from '../lib/features/formula-panel.ts';

const { Workbook, Range } = GC.Spread.Sheets;

function editor(options?: { tabSize?: number; formatWidthLimit?: number }) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const wb = new Workbook();
  const panel = new FormulaEditor(
    host,
    options ?? { tabSize: 4, formatWidthLimit: 40 },
  );
  panel.attach(wb);
  return { host, wb, panel };
}
/** A plain panel (no `formatWidthLimit`): `format()` then runs the single-line path. */
const plainEditor = () => editor({ tabSize: 4 });

describe('GC.Spread.Sheets.FormulaPanel namespace entry', () => {
  it('exposes FormulaEditor, Commands and findControl', () => {
    expect(GC.Spread.Sheets.FormulaPanel.FormulaEditor).toBe(FormulaEditor);
    expect(GC.Spread.Sheets.FormulaPanel.Commands).toBe(Commands);
    expect(GC.Spread.Sheets.FormulaPanel.findControl).toBe(findControl);
  });
});

describe('FormulaEditor (GC.Spread.Sheets.FormulaPanel.FormulaEditor)', () => {
  it('options carries the panel options passed to the constructor', () => {
    const { panel } = editor();
    expect(panel.options).toMatchObject({ tabSize: 4, formatWidthLimit: 40 });
  });
  it('text reads the panel text and stores updates', () => {
    const { panel } = editor();
    panel.text('=1+2');
    expect(panel.text()).toBe('=1+2');
  });
  it('attach binds the panel to a workbook and shows the active cell', () => {
    const host = document.createElement('div');
    const wb = new Workbook();
    wb.getActiveSheet().setFormula(0, 0, '1+2');
    const panel = new FormulaEditor(host);
    panel.attach(wb);
    expect(panel.text()).toBe('=1+2');
  });
  it('detach unbinds the workbook so refresh stops following the sheet', () => {
    const { wb, panel } = editor();
    panel.detach();
    wb.getActiveSheet().setFormula(0, 0, '7');
    panel.refresh();
    expect(panel.text()).not.toBe('=7');
  });
  it('refresh reloads the text from the active cell', () => {
    const { wb, panel } = editor();
    wb.getActiveSheet().setFormula(0, 0, 'SUM(1,2)');
    wb.getActiveSheet().setActiveCell(0, 0);
    panel.refresh();
    expect(panel.text()).toBe('=SUM(1,2)');
  });
  it('format normalizes spacing around operators and commas', () => {
    const { panel } = plainEditor();
    panel.text('=A1+B2');
    panel.format();
    expect(panel.text()).toBe('=A1 + B2');
  });
  it('commandManager answers a command manager with the panel commands registered', () => {
    const { panel } = editor();
    const manager = panel.commandManager();
    expect(typeof manager.execute).toBe('function');
    expect(() => manager.execute({ cmd: 'formatDocument' })).not.toThrow();
  });
  it('destroy removes the panel DOM and the findControl registration', () => {
    const { panel, host } = editor();
    panel.destroy();
    expect(findControl(host)).toBeUndefined();
    expect(host.querySelector('textarea')).toBeNull();
  });
});

describe('FormulaPanel.Commands (6 declared command objects)', () => {
  const names = [
    'closeHints',
    'commitContentToActiveCell',
    'exitEdit',
    'formatDocument',
    'showHints',
    'toggleAbsoluteRelativeReferences',
  ] as const;
  it.each(names)('%s is a command object with execute()', (name) => {
    const command = Commands[name] as unknown as {
      execute(editor: unknown): void;
    };
    expect(typeof command.execute).toBe('function');
    const { panel } = editor();
    expect(() => command.execute(panel)).not.toThrow();
  });
  it('formatDocument.execute runs the editor format', () => {
    const { panel } = plainEditor();
    panel.text('=1+2');
    Commands.formatDocument.execute(panel);
    expect(panel.text()).toBe('=1 + 2');
  });
  it('commitContentToActiveCell.execute writes the panel text into the active cell', () => {
    const { wb, panel } = editor();
    wb.getActiveSheet().setActiveCell(2, 3);
    panel.text('=2+3');
    Commands.commitContentToActiveCell.execute(panel);
    expect(wb.getActiveSheet().getFormula(2, 3)).toBe('2+3');
  });
});

describe('FormulaPanel.findControl', () => {
  it('answers the editor registered for a host element', () => {
    const { panel, host } = editor();
    expect(findControl(host)).toBe(panel);
  });
});

const CE = GC.Spread.Sheets.CalcEngine as unknown as Record<
  string,
  (...args: unknown[]) => unknown
>;
const GCE = GC.Spread.CalcEngine as unknown as {
  Expression: new (type?: number) => { type: number };
  CalcError: {
    parse(value: string): { toString(): string; error: string };
  } & (new (error: string) => { error: string });
  CalcArray: new (array?: unknown[][]) => {
    array: unknown[][];
    rowCount: number;
    colCount: number;
  };
  ExcelCompatibleCalcMode: boolean;
  AsyncEvaluateContext: new (context: unknown) => {
    setAsyncResult(value: unknown): void;
  };
  Functions: {
    Function: new (
      name?: string,
      minArgs?: number,
      maxArgs?: number,
    ) => Record<string, (...a: unknown[]) => unknown> & {
      name: string;
      minArgs: number;
      maxArgs: number;
      typeName: string;
    };
    AsyncFunction: new () => Record<string, (...a: unknown[]) => unknown>;
    defineGlobalCustomFunction(name: string, fn: unknown): unknown;
    findGlobalFunction(name?: string): unknown;
    removeGlobalFunction(name?: string): void;
  };
  LanguagePackages: {
    languagePackages(name?: string | null): string | undefined;
  };
};

describe('GC.Spread.Sheets.CalcEngine functions', () => {
  it('evaluateFormula evaluates a formula against a sheet context', () => {
    const sheet = new Workbook().getActiveSheet();
    expect(CE.evaluateFormula!(sheet, '=1+2*3')).toBe(7);
  });
  it('evaluateFormulaAsync resolves with the computed value', async () => {
    const sheet = new Workbook().getActiveSheet();
    await expect(CE.evaluateFormulaAsync!(sheet, '="a"&"b"')).resolves.toBe(
      'ab',
    );
  });
  it('formulaToExpression builds an Expression tree for a formula', () => {
    const expression = CE.formulaToExpression!(new Workbook(), '=1+2') as {
      type: number;
    };
    expect(expression).toBeInstanceOf(GCE.Expression);
    expect(typeof expression.type).toBe('number');
  });
  it('expressionToFormula renders an Expression tree back to text', () => {
    const wb = new Workbook();
    const expression = CE.formulaToExpression!(wb, '=1+2');
    expect(String(CE.expressionToFormula!(wb, expression))).toBe('1+2');
  });
  it('formulaToRanges lists the ranges referenced by a formula', () => {
    const sheet = new Workbook().getActiveSheet();
    const ranges = CE.formulaToRanges!(sheet, '=A1:B2+C5') as (Range & {
      sheetName?: string;
    })[];
    expect(ranges.length).toBe(2);
    expect(ranges[0]).toMatchObject({
      row: 0,
      col: 0,
      rowCount: 2,
      colCount: 2,
    });
    expect(ranges[0].sheetName).toBe(sheet.name());
  });
  it('rangeToFormula renders a Range as an A1 formula fragment', () => {
    expect(CE.rangeToFormula!(new Range(0, 0, 2, 2))).toBe('$A$1:$B$2');
  });
  it('rangesToFormula joins several ranges with commas', () => {
    const text = CE.rangesToFormula!([
      new Range(0, 0, 1, 1),
      new Range(4, 4, 1, 1),
    ]);
    expect(text).toBe('$A$1,$E$5');
  });
  it('goalSeek changes a cell until the formula reaches the desired result', () => {
    const sheet = new Workbook().getActiveSheet();
    sheet.setValue(0, 0, 2);
    sheet.setFormula(1, 0, 'A1*2');
    const ok = CE.goalSeek!(sheet, 0, 0, sheet, 1, 0, 10, {
      maximumIterations: 5000,
    });
    expect(ok).toBe(true);
    expect(Math.round(Number(sheet.getValue(0, 0)) * 2)).toBe(10);
  });
});

describe('GC.Spread.CalcEngine core types', () => {
  it('CalcArray stores a rectangular array result', () => {
    const array = new GCE.CalcArray([
      [1, 2],
      [3, 4],
    ]);
    expect(array.rowCount).toBe(2);
    expect(array.colCount).toBe(2);
    expect(array.array[1]).toEqual([3, 4]);
  });
  it('CalcError.parse recognizes an error literal', () => {
    const error = GCE.CalcError.parse('#DIV/0!');
    expect(error.error).toBe('#DIV/0!');
  });
  it('CalcError.toString renders the error literal back', () => {
    expect(new GCE.CalcError('#VALUE!').toString()).toBe('#VALUE!');
  });
  it('ExcelCompatibleCalcMode answers the flag (false by default)', () => {
    expect(GCE.ExcelCompatibleCalcMode).toBe(false);
  });
  it('AsyncEvaluateContext.setAsyncResult delivers the value to the waiting cell', () => {
    let delivered: unknown;
    const context = new GCE.AsyncEvaluateContext({});
    (
      context as unknown as { _setCallback(cb: (value: unknown) => void): void }
    )._setCallback((value) => {
      delivered = value;
    });
    context.setAsyncResult(42);
    expect(delivered).toBe(42);
  });
  it('Expression.type stores the expression type constant', () => {
    expect(new GCE.Expression(2).type).toBe(2);
    const empty = new GCE.Expression();
    expect(empty.type).toBeUndefined();
    empty.type = 3;
    expect(empty.type).toBe(3);
  });
});

describe('GC.Spread.CalcEngine.Functions.Function (16 declared members)', () => {
  const fn = () => new GCE.Functions.Function('MYFN', 1, 3);
  it('name stores the function name', () => {
    expect(fn().name).toBe('MYFN');
  });
  it('minArgs stores the minimum argument count', () => {
    expect(fn().minArgs).toBe(1);
  });
  it('maxArgs stores the maximum argument count', () => {
    expect(fn().maxArgs).toBe(3);
  });
  it('typeName answers the Function type name', () => {
    expect(fn().typeName).toBe('Function');
  });
  it('acceptsArray answers false by default per argument index', () => {
    expect(fn().acceptsArray!(0)).toBe(false);
  });
  it('acceptsError answers false by default per argument index', () => {
    expect(fn().acceptsError!(0)).toBe(false);
  });
  it('acceptsMissingArgument answers false by default per argument index', () => {
    expect(fn().acceptsMissingArgument!(0)).toBe(false);
  });
  it('acceptsReference answers false by default per argument index', () => {
    expect(fn().acceptsReference!(0)).toBe(false);
  });
  it('description answers the function description bag', () => {
    expect(fn().description()).toEqual({ description: '', parameters: [] });
  });
  it('evaluate answers undefined on the base class', () => {
    expect(fn().evaluate!(1, 2)).toBeUndefined();
  });
  it('findBranchArgument answers -1 on the base class', () => {
    expect(fn().findBranchArgument!(true)).toBe(-1);
  });
  it('findTestArgument answers 0 on the base class', () => {
    expect(fn().findTestArgument!()).toBe(0);
  });
  it('isBranch answers false on the base class', () => {
    expect(fn().isBranch!()).toBe(false);
  });
  it('isContextSensitive answers false on the base class', () => {
    expect(fn().isContextSensitive!()).toBe(false);
  });
  it('isVolatile answers false on the base class', () => {
    expect(fn().isVolatile!()).toBe(false);
  });
  it('supportCalcWorker answers false on the base class', () => {
    expect(fn().supportCalcWorker!()).toBe(false);
  });
});

describe('GC.Spread.CalcEngine.Functions.AsyncFunction (4 declared members)', () => {
  const fn = () =>
    new GCE.Functions.AsyncFunction() as unknown as {
      defaultValue(): unknown;
      evaluateAsync(context: unknown, args: unknown): unknown;
      evaluateMode(): number;
      interval(): number;
    };
  it('defaultValue answers the value shown while the async result is pending', () => {
    expect(fn().defaultValue()).toBe(null);
  });
  it('evaluateAsync answers undefined on the base class', () => {
    expect(fn().evaluateAsync({}, [])).toBeUndefined();
  });
  it('evaluateMode answers the on-recalculation mode by default', () => {
    expect(fn().evaluateMode()).toBe(0);
  });
  it('interval answers 0 by default', () => {
    expect(fn().interval()).toBe(0);
  });
});

describe('GC.Spread.CalcEngine.Functions global registry', () => {
  it('defineGlobalCustomFunction registers the function and answers it', () => {
    const fn = new GCE.Functions.Function('T102FN', 0, 0);
    (fn as unknown as { evaluate(): number }).evaluate = () => 7;
    expect(GCE.Functions.defineGlobalCustomFunction('T102FN', fn)).toBe(fn);
    GCE.Functions.removeGlobalFunction('T102FN');
  });
  it('findGlobalFunction answers the registered function or the whole list', () => {
    const fn = new GCE.Functions.Function('T102FIND', 0, 0);
    GCE.Functions.defineGlobalCustomFunction('T102FIND', fn);
    try {
      expect(GCE.Functions.findGlobalFunction('t102find')).toBe(fn);
      expect(GCE.Functions.findGlobalFunction()).toContain(fn);
    } finally {
      GCE.Functions.removeGlobalFunction('T102FIND');
    }
  });
  it('removeGlobalFunction drops the registration', () => {
    const fn = new GCE.Functions.Function('T102DROP', 0, 0);
    GCE.Functions.defineGlobalCustomFunction('T102DROP', fn);
    GCE.Functions.removeGlobalFunction('T102DROP');
    expect(GCE.Functions.findGlobalFunction('T102DROP')).toBeUndefined();
  });
});

describe('GC.Spread.CalcEngine.LanguagePackages.languagePackages', () => {
  it('answers without throwing and reports the active package name or undefined', () => {
    const active = GCE.LanguagePackages.languagePackages();
    expect(active === undefined || typeof active === 'string').toBe(true);
  });
  it('a named lookup answers the package name or undefined', () => {
    const italian = GCE.LanguagePackages.languagePackages('italian');
    expect(italian === undefined || italian === 'italian').toBe(true);
  });
});
