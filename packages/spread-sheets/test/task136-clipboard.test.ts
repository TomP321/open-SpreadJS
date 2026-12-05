// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 136 clipboard parity — copyTo/moveTo semantics. Every expectation is the value measured on
 * the official trial (`apps/designer-compare` `?side=official&platform=win`, battery dumps
 * `.probe/t136/batt2-official.json` / `batt3-official.json`; keys cited per test).
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import type { Interaction } from '../lib/interaction.ts';
import { parseExcelHtml } from '../lib/features/paste-excel.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';
import { transferRangeCross } from '../lib/sheet-shifts.ts';

stubCanvas2d();
const domProto = HTMLElement.prototype as unknown as {
  setPointerCapture?: () => void;
  releasePointerCapture?: () => void;
};
domProto.setPointerCapture ??= () => {};
domProto.releasePointerCapture ??= () => {};

const { Workbook } = GC.Spread.Sheets;
const CO = GC.Spread.Sheets.CopyToOptions;
const Events = GC.Spread.Sheets.Events;

function sheet(): any {
  const wb = new Workbook();
  return wb.getActiveSheet();
}

type ViewLike = { root: HTMLElement; interaction?: unknown };
function attached(): {
  wb: any;
  sheet: any;
  view: ViewLike;
  interaction: Interaction;
} {
  const host = document.createElement('div');
  Object.defineProperties(host, {
    clientWidth: { configurable: true, value: 640 },
    clientHeight: { configurable: true, value: 480 },
  });
  document.body.append(host);
  const wb = new Workbook(host);
  const sh = wb.getActiveSheet();
  const view = wb._renderer() as unknown as
    (ViewLike & { layout?: () => void; computeSlots?: () => void }) | undefined;
  if (view)
    Object.defineProperties((view as any).root, {
      clientWidth: { configurable: true, value: 640 },
      clientHeight: { configurable: true, value: 480 },
    });
  view?.layout?.();
  view?.computeSlots?.();
  return {
    wb,
    sheet: sh,
    view: view!,
    interaction: view!.interaction as Interaction,
  };
}

/** Record every clipboard event's official arg shape (keys + shapes of the values). */
function listen(sh: any): {
  ev: string;
  keys: string[];
  action?: unknown;
  rng?: unknown;
  ranges?: unknown;
  fromRange?: unknown;
  fromSheet?: unknown;
  pasteOption?: unknown;
  cancel?: unknown;
  cut?: unknown;
  cdText?: unknown;
  cdHtml?: unknown;
  pdText?: unknown;
}[] {
  const log: any[] = [];
  for (const name of [
    'ClipboardChanging',
    'ClipboardChanged',
    'ClipboardPasting',
    'ClipboardPasted',
  ]) {
    sh.bind((Events as any)[name], (_e: unknown, a: any) =>
      log.push({
        ev: name,
        keys: Object.keys(a).sort(),
        action: a.action,
        rng: a.cellRange
          ? [
              a.cellRange.row,
              a.cellRange.col,
              a.cellRange.rowCount,
              a.cellRange.colCount,
            ]
          : a.cellRange,
        ranges: a.ranges
          ? a.ranges.map((r: any) => [r.row, r.col, r.rowCount, r.colCount])
          : a.ranges,
        fromRange: a.fromRange
          ? [
              a.fromRange.row,
              a.fromRange.col,
              a.fromRange.rowCount,
              a.fromRange.colCount,
            ]
          : a.fromRange,
        fromSheet: a.fromSheet,
        pasteOption: a.pasteOption,
        cancel: a.cancel,
        cut: a.isCutting,
        cdText: a.copyData && a.copyData.text,
        cdHtml: a.copyData && a.copyData.html,
        pdText: a.pasteData && a.pasteData.text,
      }),
    );
  }
  return log;
}

describe('TASK 136 copyTo/moveTo option gating', () => {
  it('copyTo without an option transfers nothing (battery copyTo-no-option)', () => {
    const sh = sheet();
    sh.setValue(0, 0, 1);
    sh.setFormula(1, 0, '=A1+1');
    sh.copyTo(0, 0, 3, 3, 2, 2);
    expect(sh.getValue(3, 3)).toBeNull();
    expect(sh.getValue(4, 4)).toBeNull();
    expect(sh.getFormula(4, 3)).toBeNull();
    // source untouched
    expect(sh.getValue(0, 0)).toBe(1);
  });

  it('moveTo without an option moves nothing (battery moveTo-no-option)', () => {
    const sh = sheet();
    sh.setValue(0, 2, 'src');
    sh.setValue(1, 2, 'dst-preexisting');
    sh.moveTo(0, 2, 1, 2, 1, 1);
    expect(sh.getValue(0, 2)).toBe('src');
    expect(sh.getValue(1, 2)).toBe('dst-preexisting');
  });

  it('copyTo(value) copies the calculated value only (battery copyTo-value)', () => {
    const sh = sheet();
    sh.setFormula(0, 0, '=$B$1*2');
    sh.setValue(0, 1, 5);
    sh.copyTo(0, 0, 2, 0, 1, 1, CO.value);
    expect(sh.getFormula(2, 0)).toBeNull();
    expect(sh.getValue(2, 0)).toBe(10);
    expect(sh.getText(2, 0)).toBe('10');
  });

  it('copyTo(formula) re-bases the formula at the target (battery copyTo-formula)', () => {
    const sh = sheet();
    sh.setValue(0, 0, 10);
    sh.setFormula(0, 1, '=A1*2');
    sh.copyTo(0, 1, 2, 1, 1, 1, CO.formula);
    expect(sh.getFormula(2, 1)).toBe('A3*2');
    expect(sh.getValue(2, 1)).toBe(0);
  });

  it('copyTo(all) copies values, formulas, styles and spans, materialising the target style (battery copyTo-all)', () => {
    const sh = sheet();
    sh.setValue(0, 0, 1);
    sh.setValue(0, 1, 'x');
    sh.setFormula(1, 0, '=A1+1');
    sh.setFormula(1, 1, '=$A$1+1');
    const st = new GC.Spread.Sheets.Style();
    st.backColor = 'red';
    st.fontWeight = 'bold';
    sh.setStyle(0, 0, st);
    sh.addSpan(0, 1, 1, 2);
    sh.copyTo(0, 0, 3, 3, 2, 2, CO.all);
    // formulas re-based at the target (relative shifts, absolute stays)
    expect(sh.getFormula(4, 3)).toBe('D4+1');
    expect(sh.getFormula(4, 4)).toBe('$A$1+1');
    // span copied (OFF spans: [[0,1,1,2],[3,4,1,2]])
    expect(
      (sh.toJSON().spans ?? []).map((x: any) => [
        x.row,
        x.col,
        x.rowCount,
        x.colCount,
      ]),
    ).toEqual([
      [0, 1, 1, 2],
      [3, 4, 1, 2],
    ]);
    // style records: the trial writes the cell-level defaults (hAlign 3=general, vAlign 0=top,
    // themeFont "Body", imeMode 1) onto every copied cell, keeping the explicit parts.
    const rec = (sh.toJSON().data.dataTable['3']['3'].style ?? {}) as any;
    expect(rec.backColor).toBe('red');
    expect(rec.fontWeight).toBe('bold');
    expect(rec.hAlign).toBe(3);
    expect(rec.vAlign).toBe(0);
    expect(rec.themeFont).toBe('Body');
    expect(rec.imeMode).toBe(1);
    const plain = (sh.toJSON().data.dataTable['3']['4'].style ?? {}) as any;
    expect(plain.hAlign).toBe(3);
    expect(plain.vAlign).toBe(0);
    expect(plain.themeFont).toBe('Body');
    expect(plain.imeMode).toBe(1);
  });

  it('moveTo(all) clears the source, materialises the target style and moves references (battery moveTo-all)', () => {
    const sh = sheet();
    sh.setValue(0, 0, 5);
    sh.setValue(1, 0, 6);
    sh.setFormula(0, 1, '=A1+A2');
    sh.setFormula(1, 1, '=$A$1*2');
    sh.moveTo(0, 0, 3, 3, 2, 1, CO.all);
    expect(sh.getValue(0, 0)).toBeNull();
    expect(sh.getValue(1, 0)).toBeNull();
    expect(sh.getValue(3, 3)).toBe(5);
    expect(sh.getValue(4, 3)).toBe(6);
    // formulas that pointed at the moved cells follow them (trial answers D4+D5 / $D$4*2)
    expect(sh.getFormula(0, 1)).toBe('D4+D5');
    expect(sh.getValue(0, 1)).toBe(11);
    expect(sh.getFormula(1, 1)).toBe('$D$4*2');
    expect(sh.getValue(1, 1)).toBe(10);
    const rec = (sh.toJSON().data.dataTable['3']['3'].style ?? {}) as any;
    expect(rec.hAlign).toBe(3);
    expect(rec.vAlign).toBe(0);
    expect(rec.themeFont).toBe('Body');
    expect(rec.imeMode).toBe(1);
  });

  it('a reference shifted off the sheet becomes #REF! in the formula and the value (battery copyTo-ref-off)', () => {
    const sh = sheet();
    sh.setValue(1, 0, 3);
    sh.setFormula(2, 0, '=A2*2');
    sh.copyTo(2, 0, 0, 0, 1, 1, CO.all); // =A2*2 copied 2 rows up → A0 is off the sheet
    expect(sh.getFormula(0, 0)).toBe('#REF!*2');
    expect(String(sh.getValue(0, 0))).toBe('#REF!');
    expect(sh.getText(0, 0)).toBe('#REF!');
  });

  it('copyTo(all) copies hidden rows/columns values (battery copyTo-hidden)', () => {
    const sh = sheet();
    sh.setValue(0, 0, 'r0');
    sh.setValue(1, 0, 'r1');
    sh.setValue(2, 0, 'r2');
    sh.setRowVisible(1, false);
    sh.setColumnVisible(1, false);
    sh.setValue(0, 1, 'c1hidden');
    sh.setValue(1, 1, 'c1h2');
    sh.copyTo(0, 0, 4, 0, 3, 2, CO.all);
    expect([4, 5, 6].map((r) => [0, 1].map((c) => sh.getText(r, c)))).toEqual([
      ['r0', 'c1hidden'],
      ['r1', 'c1h2'],
      ['r2', ''],
    ]);
    expect([4, 5, 6].map((r) => sh.getRowVisible(r))).toEqual([
      true,
      true,
      true,
    ]);
  });

  it('copyTo(all) writes a materialised style record on every block position, also empty sources (battery ui-style-matrix dt.4.3)', () => {
    const sh = sheet();
    sh.setValue(0, 0, 'a');
    sh.copyTo(0, 0, 3, 3, 2, 2, CO.all); // source (0,1),(1,0),(1,1) are empty
    const dt = sh.toJSON().data.dataTable;
    expect(dt['3']['3'].value).toBe('a');
    for (const [r, c] of [
      ['3', '4'],
      ['4', '3'],
      ['4', '4'],
    ] as const) {
      const style = (dt[r]?.[c]?.style ?? {}) as any;
      expect([
        style.hAlign,
        style.vAlign,
        style.themeFont,
        style.imeMode,
      ]).toEqual([3, 0, 'Body', 1]);
    }
  });
});

describe('TASK 136 clipboard events, flavours and commands (ui battery keys)', () => {
  it('ClipboardChanging/Changed args and copied flavours match the trial (ui-copy-paste-basic)', () => {
    const { sheet: sh, interaction } = attached();
    const log = listen(sh);
    sh.setValue(0, 0, 1);
    sh.setValue(0, 1, 2);
    sh.setValue(1, 0, 'three');
    sh.setValue(1, 1, 4.5);
    const st = new GC.Spread.Sheets.Style();
    st.backColor = '#ff0000';
    st.fontWeight = 'bold';
    sh.setStyle(0, 1, st);
    sh.setSelection(0, 0, 2, 2);
    interaction._copySelection(false);
    expect(log.map((x) => x.ev)).toEqual([
      'ClipboardChanging',
      'ClipboardChanged',
    ]);
    expect(log[0].keys).toEqual([
      'action',
      'cancel',
      'copyData',
      'isCutting',
      'ranges',
      'sheet',
      'sheetName',
    ]);
    expect(log[0].action).toBe(1);
    expect(log[0].cut).toBe(false);
    expect(log[0].cancel).toBe(false);
    expect(log[0].ranges).toEqual([[0, 0, 2, 2]]);
    expect(log[0].cdText).toBe('1\t2\r\nthree\t4.5\r\n');
    // ClipboardChanged carries ONLY {copyData, sheet, sheetName}
    expect(log[1].keys).toEqual(['copyData', 'sheet', 'sheetName']);
    expect(log[1].cdText).toBe('1\t2\r\nthree\t4.5\r\n');
    const html = (log[1] as any).cdHtml;
    expect(html).toBe(
      '<html>\r\n<head>\r\n<style>\r\n.sjs1{\r\nfont:11.00pt Calibri;\r\nwhite-space:nowrap;\r\nvertical-align:top\r\n}\r\n.sjs2{\r\nbackground-color:#ff0000;\r\nfont:bold 11.00pt Calibri;\r\nwhite-space:nowrap;\r\nvertical-align:top\r\n}\r\n</style>\r\n</head>\r\n<body>\r\n<table gc-sjs-clipboard="true" style="min-width:1px;min-height:1px;"><tr><td class="sjs1">1</td><td class="sjs2">2</td></tr><tr><td class="sjs1">three</td><td class="sjs1">4.5</td></tr></table>\r\n</body>\r\n</html>',
    );
  });

  it('ClipboardPasting/Pasted args match the trial and a cut pastes with the reset Changing between them (ui-cut-paste-follow)', () => {
    const { sheet: sh, interaction } = attached();
    const log = listen(sh);
    sh.setValue(0, 0, 10);
    sh.setFormula(1, 0, '=A1+1');
    sh.setValue(4, 3, 'target-pre');
    sh.setSelection(0, 0, 1, 1);
    interaction._copySelection(true);
    expect(log[0].action).toBe(2);
    expect(log[0].cut).toBe(true);
    sh.setSelection(4, 3, 1, 1);
    interaction.pasteValues([['10']]);
    expect(log.slice(2).map((x) => x.ev)).toEqual([
      'ClipboardPasting',
      'ClipboardChanging',
      'ClipboardPasted',
    ]);
    const pasting = log[2];
    expect(pasting.keys).toEqual([
      'action',
      'cancel',
      'cellRange',
      'fromRange',
      'fromSheet',
      'isCutting',
      'pasteData',
      'pasteOption',
      'sheet',
      'sheetName',
      'shiftCells',
    ]);
    expect(pasting.action).toBe(2);
    expect(pasting.cut).toBe(true);
    expect(pasting.rng).toEqual([4, 3, 1, 1]);
    expect(pasting.fromRange).toEqual([0, 0, 1, 1]);
    expect(pasting.fromSheet).toBe('Sheet1');
    expect(pasting.pasteOption).toBe(0);
    const reset = log[3];
    expect(reset.keys).toEqual([
      'action',
      'cancel',
      'copyData',
      'ranges',
      'sheet',
      'sheetName',
    ]);
    expect(reset.action).toBe(3);
    expect(reset.ranges).toEqual([[0, 0, 1, 1]]);
    const pasted = log[4];
    expect(pasted.keys).toEqual([
      'action',
      'cellRange',
      'fromRange',
      'fromSheet',
      'isCutting',
      'pasteData',
      'pasteOption',
      'sheet',
      'sheetName',
      'shiftCells',
    ]);
    // source cleared, references to the cut cells shift by the move delta (OFF: A2's =A1+1 → D5+1,
    // battery ui-cut-paste-follow; same rule as moveTo-all where B1 becomes D4+D5)
    expect(sh.getValue(4, 3)).toBe(10);
    expect(sh.getValue(0, 0)).toBeNull();
    expect(sh.getFormula(1, 0)).toBe('D5+1');
    // battery ui-cut-paste-follow: the moved cell carries an (unserialised) empty style instance
    const movedStyle = sh.getStyle(4, 3);
    expect(movedStyle).toBeTruthy();
    expect(String(movedStyle.font)).toBe('');
    expect(sh.toJSON().data.dataTable['4']['3'].style).toBeUndefined();
  });

  it('whole-row / whole-column copies extend over the sheet and honour copyPasteHeaderOptions (ui-header-full-row/-col/-none)', () => {
    const { sheet: sh, wb, interaction } = attached();
    const log = listen(sh);
    sh.setValue(2, 0, 'row3');
    sh.setValue(2, 1, 5);
    sh.setSelection(2, -1, 1, -1);
    interaction._copySelection(false);
    expect(log[0].ranges).toEqual([[2, -1, 1, -1]]); // battery ui-header-full-row: ranges keeps the -1 whole-row marker
    const rowText = log[0].cdText as string;
    expect(rowText.split('\t').length).toBe(sh.getColumnCount() + 1); // header "3" + all 20 columns
    expect(rowText.startsWith('3\trow3\t5\t')).toBe(true);
    // noHeaders: the header text is gone but the row still spans the whole sheet
    const optsRaw: any = (wb as any).options;
    const opts =
      typeof optsRaw === 'function' ? (wb as any).options() : optsRaw;
    opts.copyPasteHeaderOptions = 0;
    interaction._copySelection(false);
    const rowText2 = log[2].cdText as string;
    expect(rowText2.split('\t').length).toBe(sh.getColumnCount());
    expect(rowText2.startsWith('row3\t5\t')).toBe(true);
    opts.copyPasteHeaderOptions = 3;
    // whole column: the column header letter is the first line, then every row of the sheet
    sh.setSelection(-1, 2, -1, 1);
    interaction._copySelection(false);
    const colText = (log[4].cdText as string).replace(/\r\n$/, '');
    const colLines = colText.split('\r\n');
    expect(colLines[0]).toBe('C');
    expect(colLines.length).toBe(sh.getRowCount() + 1);
  });

  it('a selection that cuts a merged cell copies its full extent (ui-style-matrix)', () => {
    const { sheet: sh, interaction } = attached();
    const log = listen(sh);
    sh.setValue(1, 2, 'merged');
    sh.addSpan(1, 2, 2, 2);
    sh.setSelection(0, 0, 3, 3);
    interaction._copySelection(false);
    const lines = (log[0].cdText as string).replace(/\r\n$/, '').split('\r\n');
    expect(lines.map((l) => l.split('\t').length)).toEqual([4, 4, 4]);
    expect(lines[1]).toBe('\t\tmerged\t');
  });

  it('a cancelled ClipboardChanging resets the clipboard (action 3) and writes nothing (ui-cancel-changing)', () => {
    const { sheet: sh, interaction } = attached();
    const log = listen(sh);
    sh.bind((Events as any).ClipboardChanging, (_e: unknown, a: any) => {
      a.cancel = true;
    });
    sh.setValue(0, 0, 'cancel-me');
    sh.setSelection(0, 0, 1, 1);
    interaction.keyboardSink.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'c', ctrlKey: true, bubbles: true }),
    );
    // OFF sequence: Changing(copy, cancelled) then Changing(action=3 reset, copyData empty, no isCutting)
    expect(log.map((x) => x.ev)).toEqual([
      'ClipboardChanging',
      'ClipboardChanging',
    ]);
    expect(log[1].action).toBe(3);
    expect(log[1].keys).toEqual([
      'action',
      'cancel',
      'copyData',
      'ranges',
      'sheet',
      'sheetName',
    ]);
    expect(log[1].cdText).toBe('');
    // the paired native copy event must now be swallowed (no events, no OS write)
    const store = new Map<string, string>();
    const event = new Event('copy', { bubbles: true, cancelable: true });
    Object.defineProperty(event, 'clipboardData', {
      value: {
        setData: (t: string, v: string) => void store.set(t, v),
        getData: (t: string) => store.get(t) ?? '',
      },
    });
    interaction.keyboardSink.dispatchEvent(event);
    expect(log.length).toBe(2);
    expect(store.size).toBe(0); // OS clipboard untouched
    expect(log.filter((x) => x.ev === 'ClipboardChanged').length).toBe(0);
  });

  it('a cancelled ClipboardPasting skips ClipboardPasted and the write (ui-cancel-pasting)', () => {
    const { sheet: sh, interaction } = attached();
    const log = listen(sh);
    sh.setValue(0, 0, 'CP');
    sh.setSelection(0, 0, 1, 1);
    interaction._copySelection(false);
    sh.bind((Events as any).ClipboardPasting, (_e: unknown, a: any) => {
      a.cancel = true;
    });
    sh.setSelection(2, 2, 1, 1);
    interaction.pasteValues([['CP']]);
    expect(log.map((x) => x.ev)).toEqual([
      'ClipboardChanging',
      'ClipboardChanged',
      'ClipboardPasting',
    ]);
    expect(sh.getValue(2, 2)).toBeNull();
  });

  it('the copy/cut/paste commands are inert on a plain workbook, like the trial (ui-command-copy-paste)', () => {
    const { sheet: sh, wb } = attached();
    const log = listen(sh);
    sh.setValue(0, 0, 'CM1');
    sh.setValue(0, 1, 'CM2');
    sh.setSelection(0, 0, 1, 2);
    const cm = wb.commandManager();
    expect(cm.execute({ cmd: 'copy' })).toBeFalsy();
    expect(cm.execute({ cmd: 'cut' })).toBeFalsy();
    expect(cm.execute({ cmd: 'paste' })).toBeFalsy();
    expect(log.length).toBe(0);
    expect(sh.getValue(0, 0)).toBe('CM1');
    expect(sh.getValue(0, 1)).toBe('CM2');
  });

  it('UI cut+paste moves the RAW style record — no materialised defaults (ui-cut-styled)', () => {
    const { sheet: sh, interaction } = attached();
    sh.setValue(0, 0, 'src');
    const st = new GC.Spread.Sheets.Style();
    st.backColor = '#ff0000';
    st.fontWeight = 'bold';
    sh.setStyle(0, 0, st);
    sh.setFormula(1, 0, '=A1');
    sh.setSelection(0, 0, 1, 1);
    interaction._copySelection(true);
    sh.setSelection(2, 2, 1, 1);
    interaction.pasteValues([['src']]);
    const rec = (sh.toJSON().data.dataTable['2']['2'].style ?? {}) as any;
    expect(rec.backColor).toBe('#ff0000');
    expect(rec.fontWeight).toBe('bold');
    // OFF dt.2.2 style keys: backColor/font/fontWeight only — none of the materialised defaults
    expect(rec.hAlign).toBeUndefined();
    expect(rec.vAlign).toBeUndefined();
    expect(rec.themeFont).toBeUndefined();
    expect(rec.imeMode).toBeUndefined();
    // the formula that pointed at the cut cell follows the move delta (OFF: =A1 at B2 → C3)
    expect(sh.getFormula(1, 0)).toBe('C3');
  });

  it('an external HTML paste carries the AutoFormatter slot and the browser default font (ui-excel-paste)', () => {
    const { sheet: sh, interaction } = attached();
    const html =
      '<html><body><table><tr><td style="font-weight:bold">100</td><td>Alpha</td></tr><tr><td>200</td><td>Beta</td></tr></table></body></html>';
    const cells = parseExcelHtml(html);
    interaction.pasteValues(
      [
        ['100', 'Alpha'],
        ['200', 'Beta'],
      ],
      cells ?? undefined,
    );
    const dt = sh.toJSON().data.dataTable;
    expect(dt['0']['0'].value).toBe(100);
    expect(dt['0']['1'].value).toBe('Alpha');
    // OFF dt.0.0.style: { autoFormatter: {}, font: "700 16px 'Times New Roman'", fontSize: '16px', fontFamily: "'Times New Roman'", fontWeight: '700' }
    const style = dt['0']['0'].style as any;
    expect(style.autoFormatter).toEqual({});
    expect(style.fontSize).toBe('16px');
    expect(style.fontFamily).toBe("'Times New Roman'");
    expect(String(style.font)).toContain('16px');
    expect(String(style.font)).toContain('Times New Roman');
  });

  it('allowCopyPasteExcelStyle=false drops the HTML styles but keeps the AutoFormatter (ui-excel-style-off)', () => {
    const { sheet: sh, wb, interaction } = attached();
    const optionsRaw: any = (wb as any).options;
    const opts =
      typeof optionsRaw === 'function' ? (wb as any).options() : optionsRaw;
    opts.allowCopyPasteExcelStyle = false;
    const html =
      '<html><body><table><tr><td style="font-weight:bold">100</td><td>Alpha</td></tr></table></body></html>';
    const cells = parseExcelHtml(html);
    interaction.pasteValues([['100', 'Alpha']], cells ?? undefined);
    const dt = sh.toJSON().data.dataTable;
    expect(dt['0']['0'].value).toBe(100);
    expect(dt['0']['1'].value).toBe('Alpha');
    // OFF dt.0 = {"0":{"value":100,"style":{"autoFormatter":{}}},"1":{"value":"Alpha","style":{"autoFormatter":{}}}}
    const style = dt['0']['0'].style as any;
    expect(style.autoFormatter).toEqual({});
    expect(style.font).toBeUndefined();
    expect(style.fontSize).toBeUndefined();
    expect(style.fontFamily).toBeUndefined();
  });
});

describe('TASK 136 conditional formats and data validation transfer (official probes batt4-official.json)', () => {
  const CF = GC.Spread.Sheets.ConditionalFormatting;
  const Range = GC.Spread.Sheets.Range;
  const rule = (ranges: [number, number, number, number][], formula = '2') => {
    const r = new CF.NormalConditionRule(CF.RuleType.cellValueRule);
    r.ruleType(CF.RuleType.cellValueRule);
    r.operator(CF.ComparisonOperators.greaterThan);
    r.formula(formula);
    r.ranges(ranges.map((a) => new Range(a[0], a[1], a[2], a[3])));
    return r;
  };
  const cfRules = (sh: any) =>
    (sh.toJSON().conditionalFormats ?? { rules: [] }).rules;

  it('copyTo(all) duplicates an intersecting rule shifted, bumping priorities, and a cellValueRule never serialises formula (copyTo-cf-dv)', () => {
    const sh = sheet();
    sh.setValue(0, 0, 5);
    sh.setValue(0, 1, 'a');
    sh.conditionalFormats.addRule(rule([[0, 0, 1, 1]]));
    sh.copyTo(0, 0, 2, 0, 1, 2, CO.all);
    const rules = cfRules(sh);
    // OFF: [{operator:2,priority:2,ranges:[(0,0,1,1)],ruleType:1},{operator:2,ranges:[(2,0,1,1)],ruleType:1}]
    expect(rules.length).toBe(2);
    expect(rules[0].formula).toBeUndefined();
    expect(rules[0].priority).toBe(2);
    expect(rules[0].ranges).toEqual([
      { row: 0, col: 0, rowCount: 1, colCount: 1 },
    ]);
    expect(rules[1].ranges).toEqual([
      { row: 2, col: 0, rowCount: 1, colCount: 1 },
    ]);
    expect(rules[1].priority).toBeUndefined();
  });

  it('a shifted copy already covered by the rule itself is skipped (copyTo-cf-covered)', () => {
    const sh = sheet();
    sh.setValue(0, 0, 'x');
    sh.conditionalFormats.addRule(rule([[0, 0, 3, 2]]));
    sh.copyTo(0, 0, 1, 1, 1, 1, CO.all);
    expect(cfRules(sh).length).toBe(1);
  });

  it('a rule bigger than the block duplicates only the intersecting portion (copyTo-cf-partial)', () => {
    const sh = sheet();
    sh.setValue(1, 1, 'x');
    sh.conditionalFormats.addRule(rule([[0, 0, 2, 2]]));
    sh.copyTo(1, 1, 3, 3, 1, 1, CO.all);
    const rules = cfRules(sh);
    // OFF partialOverlap ranges: [[(0,0,2,2)],[(3,3,1,1)]]
    expect(rules.length).toBe(2);
    expect(rules[0].ranges).toEqual([
      { row: 0, col: 0, rowCount: 2, colCount: 2 },
    ]);
    expect(rules[1].ranges).toEqual([
      { row: 3, col: 3, rowCount: 1, colCount: 1 },
    ]);
  });

  it('moveTo(all) cuts the portion out of the source rule (trial remainder order) and re-inserts it shifted (moveTo-cf-partial)', () => {
    const sh = sheet();
    sh.setValue(1, 1, 'x');
    sh.conditionalFormats.addRule(rule([[0, 0, 2, 2]]));
    sh.moveTo(1, 1, 3, 3, 1, 1, CO.all);
    const rules = cfRules(sh);
    // OFF partialMove: [{priority:2,ranges:[(0,0,1,2),(1,0,1,1)]},{ranges:[(3,3,1,1)]}]
    expect(rules.length).toBe(2);
    expect(rules[0].priority).toBe(2);
    expect(rules[0].ranges).toEqual([
      { row: 0, col: 0, rowCount: 1, colCount: 2 },
      { row: 1, col: 0, rowCount: 1, colCount: 1 },
    ]);
    expect(rules[1].ranges).toEqual([
      { row: 3, col: 3, rowCount: 1, colCount: 1 },
    ]);
    expect(rules[1].priority).toBeUndefined();
  });

  it('copyTo(value) does not transfer conditional formats (copyTo-cf-value-only)', () => {
    const sh = sheet();
    sh.setValue(0, 0, 'x');
    sh.conditionalFormats.addRule(rule([[0, 0, 1, 1]]));
    sh.copyTo(0, 0, 2, 0, 1, 1, CO.value);
    expect(cfRules(sh).length).toBe(1);
  });

  it('copyTo extends the SAME validation record shifted; validators fully in the block duplicate, covered targets skip (copyTo-cf-dv, subBlockCopy, twoValidators, styleOnlyCopy)', () => {
    const sh = sheet();
    sh.setValue(0, 0, 'x');
    sh.setValue(0, 1, 'y');
    sh.setDataValidator(
      0,
      0,
      GC.Spread.Sheets.DataValidation.createListValidator('x,y'),
    );
    sh.setDataValidator(
      0,
      1,
      GC.Spread.Sheets.DataValidation.createNumberValidator(1, 10, 0),
    );
    sh.copyTo(0, 0, 2, 0, 1, 2, CO.style);
    const v = sh.toJSON().validations;
    expect(v.length).toBe(2);
    expect(v[0].condition.ranges).toEqual([
      { row: 0, col: 0, rowCount: 1, colCount: 1 },
      { row: 2, col: 0, rowCount: 1, colCount: 1 },
    ]);
    expect(v[0].ranges).toBe('A1, A3');
    expect(v[1].condition.ranges).toEqual([
      { row: 0, col: 1, rowCount: 1, colCount: 1 },
      { row: 2, col: 1, rowCount: 1, colCount: 1 },
    ]);
    expect(v[1].ranges).toBe('B1, B3');
    expect(sh.getValue(2, 0)).toBeNull(); // style-only copy does not move values (OFF styleOnlyValue null)
    const sh2 = sheet();
    sh2.setValue(0, 0, 'x');
    sh2.setDataValidator(
      0,
      0,
      3,
      2,
      GC.Spread.Sheets.DataValidation.createListValidator('x,y'),
    );
    sh2.copyTo(0, 0, 1, 1, 1, 1, CO.all);
    expect(sh2.toJSON().validations[0].ranges).toBe('A1:B3'); // OFF subBlockCopy: covered target → no duplicate
  });

  it('moveTo replaces the validation range in place (moveToDv)', () => {
    const sh = sheet();
    sh.setValue(0, 1, 'a');
    sh.setValue(2, 3, 'pre');
    sh.setDataValidator(
      0,
      1,
      GC.Spread.Sheets.DataValidation.createListValidator('a,b'),
    );
    sh.moveTo(0, 1, 2, 3, 1, 1, CO.all);
    const v = sh.toJSON().validations;
    expect(v[0].ranges).toBe('D3'); // OFF moveToDv: ranges "D3"
    expect(v[0].condition.ranges).toEqual([
      { row: 2, col: 3, rowCount: 1, colCount: 1 },
    ]);
  });

  it('a cross-sheet paste duplicates CF rules and validators into the target sheet (ui-cross-sheet-paste)', () => {
    const wb = new Workbook();
    const first: any = wb.getActiveSheet();
    const second: any = new GC.Spread.Sheets.Worksheet('Second');
    wb.addSheet(1, second);
    first.setValue(0, 0, 3);
    first.setFormula(0, 1, '=A1*3');
    first.conditionalFormats.addRule(rule([[0, 0, 1, 1]]));
    first.setDataValidator(
      0,
      1,
      GC.Spread.Sheets.DataValidation.createListValidator('a,b,c'),
    );
    // OFF (batt4-official ui-cross-sheet-paste): both sheets end with the rule (0,0,1,1) and validation B1.
    transferRangeCross(
      first,
      new Range(0, 0, 1, 2),
      second,
      0,
      0,
      CO.all,
      false,
    );
    expect(
      (second.toJSON().conditionalFormats ?? { rules: [] }).rules[0].ranges,
    ).toEqual([{ row: 0, col: 0, rowCount: 1, colCount: 1 }]);
    expect(
      (first.toJSON().conditionalFormats ?? { rules: [] }).rules.length,
    ).toBe(1);
    expect(second.toJSON().validations[0].ranges).toBe('B1');
    expect(first.toJSON().validations[0].ranges).toBe('B1');
  });
});

describe('TASK 136 comment box click resets the copy clipboard (battery keys ui-comment-date-copy, ui-comment-hl, ui-cobj-hl)', () => {
  /** jsdom has no PointerEvent: build the shape our handlers read (same helper as task131). */
  function pointer(x: number, y: number): Event {
    const event = new Event('pointerdown', {
      bubbles: true,
      cancelable: true,
    }) as Event & Record<string, unknown>;
    Object.assign(event, {
      clientX: x,
      clientY: y,
      pointerId: 1,
      button: 0,
      buttons: 1,
      shiftKey: false,
      ctrlKey: false,
      metaKey: false,
      pointerType: 'mouse',
    });
    return event;
  }
  it('a click on the active comment box during a copy fires ClipboardChanging(action 3) and clears the internal record', () => {
    const { sheet: sh, interaction } = attached();
    const log = listen(sh);
    sh.setValue(0, 0, 'C');
    sh.setValue(0, 1, 'H');
    sh.comments.add(0, 0, 'note text');
    const view: any = sh._view();
    const overlay = view.overlay as HTMLElement;
    const r00 = view.cellRect(0, 0);
    // Battery flow: click the anchor, select the range, Ctrl+C, then click (2,2) — inside the comment box.
    overlay.dispatchEvent(
      pointer(r00.x + r00.width / 2, r00.y + r00.height / 2),
    );
    sh.setSelection(0, 0, 1, 2);
    interaction._copySelection(false);
    expect(log.map((x) => x.ev)).toEqual([
      'ClipboardChanging',
      'ClipboardChanged',
    ]);
    const boxX = r00.x + r00.width + 17 + 70,
      boxY = r00.y - 16 + 40;
    overlay.dispatchEvent(pointer(boxX, boxY));
    expect(log.map((x) => x.ev)).toEqual([
      'ClipboardChanging',
      'ClipboardChanged',
      'ClipboardChanging',
    ]);
    const reset = log[2];
    expect(reset.action).toBe(3);
    expect(reset.keys).toEqual([
      'action',
      'cancel',
      'copyData',
      'ranges',
      'sheet',
      'sheetName',
    ]);
    expect(reset.ranges).toEqual([[0, 0, 1, 2]]);
    expect(reset.cdText).toBe('');
    expect((interaction as any).clipboard).toBeUndefined();
  });
  it('a click outside the comment box keeps the internal copy record (battery keys ui-cadd-sel, ui-comment-only)', () => {
    const { sheet: sh, interaction } = attached();
    const log = listen(sh);
    sh.setValue(0, 0, 'C');
    sh.setValue(0, 1, 'V');
    sh.comments.add(0, 0, 'add note');
    const view: any = sh._view();
    const overlay = view.overlay as HTMLElement;
    const r00 = view.cellRect(0, 0);
    overlay.dispatchEvent(
      pointer(r00.x + r00.width / 2, r00.y + r00.height / 2),
    );
    sh.setSelection(0, 0, 1, 2);
    interaction._copySelection(false);
    const r20 = view.cellRect(2, 0);
    overlay.dispatchEvent(
      pointer(r20.x + r20.width / 2, r20.y + r20.height / 2),
    );
    // probe armsprobe P4: cell (3,3) center y = box top+height exactly — the border is exclusive.
    const r33 = view.cellRect(3, 3);
    overlay.dispatchEvent(
      pointer(r33.x + r33.width / 2, r33.y + r33.height / 2),
    );
    expect(
      log.filter((x) => x.ev === 'ClipboardChanging' && x.action === 3).length,
    ).toBe(0);
    expect((interaction as any).clipboard).toBeTruthy();
  });
});

describe('TASK 136 official-flavor HTML paste style model (battery key ui-comment-date-copy)', () => {
  it('auto-detected format lands in autoFormatter.formatCached, mso format in formatter, no wordWrap from the flavor nowrap', () => {
    const { sheet: sh, interaction } = attached();
    // exact `copyData.html` the trial put on the OS clipboard (batt4-official ui-comment-date-copy)
    const html =
      '<html>\r\n<head>\r\n<style>\r\n.sjs1{\r\nfont:11.00pt Calibri;\r\nwhite-space:nowrap;\r\nvertical-align:top\r\n}\r\n.sjs2{\r\nfont:11.00pt Calibri;\r\nwhite-space:nowrap;\r\nvertical-align:top;\r\nmso-number-format:"\\#\\,\\#\\#0\\.00"\r\n}\r\n</style>\r\n</head>\r\n<body>\r\n<table gc-sjs-clipboard="true" style="min-width:1px;min-height:1px;"><tr><td class="sjs1">1/2/2020</td><td class="sjs2">1,234.50</td></tr></table>\r\n</body>\r\n</html>';
    const cells = parseExcelHtml(html);
    interaction.pasteValues([['1/2/2020', '1,234.50']], cells ?? undefined);
    const dt = sh.toJSON().data.dataTable;
    // OFF dt.2.2.style: {autoFormatter:{formatCached:"M/d/yyyy"}, vAlign:0, font:"14.6667px Calibri", fontSize, fontFamily}
    const dateStyle = dt['0']['0'].style as any;
    expect(dateStyle.autoFormatter).toEqual({ formatCached: 'M/d/yyyy' });
    expect(dateStyle.formatter).toBeUndefined();
    expect(
      (sh.getStyle(0, 0) as any).formatter,
      'OFF getStyle().formatter is null — the format lives in the AutoFormatter slot only',
    ).toBeUndefined();
    expect(sh.getFormatter(0, 0)).toBe('M/d/yyyy');
    expect(dateStyle.wordWrap).toBeUndefined();
    expect(dateStyle.font).toBe('14.6667px Calibri');
    expect(dateStyle.vAlign).toBe(0);
    expect(sh.getText(0, 0)).toBe('1/2/2020');
    // OFF dt.2.3.style: {vAlign:0, font, formatter:"#,##0.00", fontSize, fontFamily} — no autoFormatter
    const numStyle = dt['0']['1'].style as any;
    expect(numStyle.formatter).toBe('#,##0.00');
    expect(numStyle.autoFormatter).toBeUndefined();
    expect(numStyle.wordWrap).toBeUndefined();
    expect(sh.getText(0, 1)).toBe('1,234.50');
  });
});

describe('TASK 136 bound-table writes and hyperlink windows (battery keys copyTo-over-table, ui-api-copyto-table, ui-hl-only)', () => {
  it('copyTo onto bound table cells writes the value through the data source — the cell record keeps only the style (copyTo-over-table)', () => {
    const sh = sheet();
    sh.tables.addFromDataSource('TData1', 2, 0, [
      { a: 1, b: 2 },
      { a: 3, b: 4 },
      { a: 5, b: 6 },
    ]);
    sh.setValue(0, 0, 'X');
    sh.setValue(0, 1, 'Y');
    sh.copyTo(0, 0, 3, 0, 1, 2, CO.all);
    // OFF grid (rows 2..5, cols 0..1): [['a','b'],['X','Y'],[3,4],[5,6]] — the pasted values land
    // in the table data, and OFF dt.3 = style-only records (no `value`).
    expect([sh.getValue(3, 0), sh.getValue(3, 1)]).toEqual(['X', 'Y']);
    const dt = sh.toJSON().data.dataTable;
    expect(dt['3']['0'].value).toBeUndefined();
    expect(dt['3']['1'].value).toBeUndefined();
    expect(dt['3']['0'].style.hAlign).toBe(3);
  });
  it('clicking a hyperlink cell opens the link in a NEW window like the trial (default target blank) (ui-hl-only)', () => {
    const { sheet: sh } = attached();
    const opened: [string, string][] = [];
    const previous = (globalThis as any).window.open;
    (globalThis as any).window.open = (url: string, target: string) => {
      opened.push([url, target]);
      return null;
    };
    try {
      sh.setValue(0, 0, 'H');
      sh.setHyperlink(0, 0, { url: 'https://example.com/h1' });
      const interaction = (sh._view() as any).interaction;
      const hit = { row: 0, col: 0 };
      (interaction as any).handleM4Hit(hit, 0, 0);
      expect(opened).toEqual([['https://example.com/h1', '_blank']]);
      opened.length = 0;
      sh.setHyperlink(0, 0, { url: 'https://example.com/h2', target: 1 });
      (interaction as any).handleM4Hit(hit, 0, 0);
      expect(opened).toEqual([['https://example.com/h2', '_self']]);
    } finally {
      (globalThis as any).window.open = previous;
    }
  });
});

/**
 * TASK 136b (2026-11-29): the copyTo/moveTo option bits re-measured on the official trial with the
 * `TASK 134` and `TASK 136` batteries in one run — probe scripts `.probe/t136b/probe1.mjs` (P1-P10),
 * `.probe/t136b/probe2.mjs` (UI cut/copy of a hyperlink cell) and `.probe/t136b/probe3.mjs` (Q1-Q6);
 * dumps in the matching `.probe/t136b/*.json` (`OFF` = the official trial's answer).
 */
describe('TASK 136b copyTo/moveTo option bits re-measured on the official', () => {
  const CF = GC.Spread.Sheets.ConditionalFormatting;
  const Range = GC.Spread.Sheets.Range;
  const rule = (ranges: [number, number, number, number][]) => {
    const r = new CF.NormalConditionRule(CF.RuleType.cellValueRule);
    r.ruleType(CF.RuleType.cellValueRule);
    r.operator(CF.ComparisonOperators.greaterThan);
    r.formula('2');
    r.ranges(ranges.map((a) => new Range(a[0], a[1], a[2], a[3])));
    return r;
  };
  const cfRules = (sh: any) =>
    (sh.toJSON().conditionalFormats ?? { rules: [] }).rules;
  const styleOf = (sh: any, r: number, c: number) =>
    (((sh.toJSON().data.dataTable[`${r}`] ?? {})[`${c}`] ?? {}).style ??
      {}) as any;

  it('the style bit materialises the cell style on EVERY target position, mapped cells included (probes P5, P7)', () => {
    const sh = sheet();
    sh.setValue(0, 0, 'a');
    sh.setValue(1, 1, 'x');
    sh.copyTo(0, 0, 3, 3, 2, 2, CO.style);
    // OFF P7 dt: 3,3 / 3,4 / 4,3 / 4,4 = style-only records, no values (the value bit was off)
    const dt = sh.toJSON().data.dataTable;
    expect([
      dt['3']['3'].value,
      dt['3']['4'].value,
      dt['4']['3'].value,
      dt['4']['4'].value,
    ]).toEqual([undefined, undefined, undefined, undefined]);
    for (const [r, c] of [
      ['3', '3'],
      ['3', '4'],
      ['4', '3'],
      ['4', '4'],
    ] as const)
      expect([
        dt[r][c].style.hAlign,
        dt[r][c].style.vAlign,
        dt[r][c].style.themeFont,
        dt[r][c].style.imeMode,
      ]).toEqual([3, 0, 'Body', 1]);
    // OFF P5: a mapped source cell that carries a value but no style record materialises too
    const sh2 = sheet();
    sh2.setValue(1, 1, 'x');
    sh2.copyTo(1, 1, 3, 3, 1, 1, CO.style);
    expect([
      styleOf(sh2, 3, 3).hAlign,
      styleOf(sh2, 3, 3).vAlign,
      styleOf(sh2, 3, 3).themeFont,
      styleOf(sh2, 3, 3).imeMode,
    ]).toEqual([3, 0, 'Body', 1]);
    // and the style bit transfers no value
    expect(sh2.getValue(3, 3)).toBeNull();
  });

  it('conditional formats travel with the conditionalFormat bit alone, and only the intersecting portion (probes P3, P5, P6, Q1, Q2, Q3)', () => {
    const sh = sheet();
    sh.setValue(1, 1, 'x');
    sh.conditionalFormats.addRule(rule([[0, 0, 2, 2]]));
    // OFF P5/P6: the style bit alone leaves every rule where it is
    sh.copyTo(1, 1, 3, 3, 1, 1, CO.style);
    expect(cfRules(sh).length).toBe(1);
    expect(cfRules(sh)[0].ranges).toEqual([
      { row: 0, col: 0, rowCount: 2, colCount: 2 },
    ]);
    sh.moveTo(1, 1, 5, 5, 1, 1, CO.value | CO.formula | CO.style | CO.span);
    expect(cfRules(sh).length).toBe(1);
    expect(cfRules(sh)[0].ranges).toEqual([
      { row: 0, col: 0, rowCount: 2, colCount: 2 },
    ]);
    // OFF Q1: copyTo(conditionalFormat) duplicates ONLY the intersecting portion, shifted,
    // and bumps the original's priority (the whole rule keeps its own range).
    sh.copyTo(1, 1, 3, 3, 1, 1, CO.conditionalFormat);
    let rules = cfRules(sh);
    expect(rules.length).toBe(2);
    expect(rules[0].ranges).toEqual([
      { row: 0, col: 0, rowCount: 2, colCount: 2 },
    ]);
    expect(rules[0].priority).toBe(2);
    expect(rules[1].ranges).toEqual([
      { row: 3, col: 3, rowCount: 1, colCount: 1 },
    ]);
    // OFF Q2: a shifted copy already covered by the rule is skipped
    const sh2 = sheet();
    sh2.setValue(0, 0, 'x');
    sh2.conditionalFormats.addRule(rule([[0, 0, 3, 2]]));
    sh2.copyTo(0, 0, 1, 1, 1, 1, CO.conditionalFormat);
    expect(cfRules(sh2).length).toBe(1);
    // OFF Q3: moveTo(conditionalFormat) cuts the portion out of the source rule (trial remainder
    // order (0,0,1,2),(1,0,1,1)) and re-inserts it shifted
    const sh3 = sheet();
    sh3.setValue(1, 1, 'x');
    sh3.conditionalFormats.addRule(rule([[0, 0, 2, 2]]));
    sh3.moveTo(1, 1, 3, 3, 1, 1, CO.conditionalFormat);
    rules = cfRules(sh3);
    expect(rules.length).toBe(2);
    expect(rules[0].ranges).toEqual([
      { row: 0, col: 0, rowCount: 1, colCount: 2 },
      { row: 1, col: 0, rowCount: 1, colCount: 1 },
    ]);
    expect(rules[1].ranges).toEqual([
      { row: 3, col: 3, rowCount: 1, colCount: 1 },
    ]);
  });

  it('data validation travels with the style bit only, not with value/formula/conditionalFormat (probes Q4a, Q4b, Q4c)', () => {
    for (const option of [CO.value, CO.conditionalFormat, CO.formula]) {
      const sh = sheet();
      sh.setValue(0, 0, 'x');
      sh.setDataValidator(
        0,
        0,
        GC.Spread.Sheets.DataValidation.createListValidator('x,y'),
      );
      sh.copyTo(0, 0, 3, 0, 1, 1, option);
      // OFF Q4a/Q4b/Q4c: the record keeps its single range — validation follows the style bit only
      expect(sh.toJSON().validations.length).toBe(1);
      expect(sh.toJSON().validations[0].ranges).toBe('A1');
      expect(sh.toJSON().validations[0].condition.ranges).toEqual([
        { row: 0, col: 0, rowCount: 1, colCount: 1 },
      ]);
    }
    // no style record without the style bit either (OFF Q5 dt.0,0 style null, Q6 spans untouched)
    const sh = sheet();
    sh.setValue(0, 0, 'x');
    sh.copyTo(0, 0, 3, 0, 1, 1, CO.tag);
    expect(sh.toJSON().data.dataTable['3']).toBeUndefined();
    sh.copyTo(0, 0, 5, 0, 1, 1, CO.span);
    expect(sh.toJSON().data.dataTable['5']).toBeUndefined();
  });

  it('a bound table target cell keeps the materialised style over a copy, and a move writes through the binding (probes P9, P10)', () => {
    const sh = sheet();
    sh.tables.addFromDataSource('TData9', 2, 0, [
      { a: 1, b: 2 },
      { a: 3, b: 4 },
      { a: 5, b: 6 },
    ]);
    sh.setValue(0, 0, 'X');
    sh.setValue(0, 1, 'Y');
    // OFF P9: style-only copy — dt.3,0 / 3,1 are style-only records, the table values stay 1 / 2
    sh.copyTo(0, 0, 3, 0, 1, 2, CO.style);
    expect([sh.getValue(3, 0), sh.getValue(3, 1)]).toEqual([1, 2]);
    const dt = sh.toJSON().data.dataTable;
    expect(dt['3']['0'].value).toBeUndefined();
    expect([dt['3']['0'].style.hAlign, dt['3']['0'].style.themeFont]).toEqual([
      3,
      'Body',
    ]);
    expect([dt['3']['1'].style.hAlign, dt['3']['1'].style.themeFont]).toEqual([
      3,
      'Body',
    ]);
    // OFF P10: moveTo(all) onto a bound cell — source cleared, target record keeps only the style,
    // the value lives in the data source
    const sh2 = sheet();
    sh2.tables.addFromDataSource('TData10', 2, 0, [
      { a: 1, b: 2 },
      { a: 3, b: 4 },
      { a: 5, b: 6 },
    ]);
    sh2.setValue(0, 0, 'X');
    sh2.moveTo(0, 0, 3, 0, 1, 1, CO.all);
    expect([sh2.getValue(0, 0), sh2.getValue(3, 0)]).toEqual([null, 'X']);
    const dt2 = sh2.toJSON().data.dataTable;
    expect(dt2['0']).toBeUndefined();
    expect(dt2['3']['0'].value).toBeUndefined();
    expect([
      dt2['3']['0'].style.hAlign,
      dt2['3']['0'].style.vAlign,
      dt2['3']['0'].style.themeFont,
      dt2['3']['0'].style.imeMode,
    ]).toEqual([3, 0, 'Body', 1]);
  });

  it('a UI cut moves the hyperlink to the paste target and writes no style record there (probe2 ui-cut-hl)', () => {
    const { sheet: sh, interaction } = attached();
    sh.setValue(0, 0, 'H');
    sh.setHyperlink(0, 0, { url: 'https://example.com/cut1', tooltip: 'tip1' });
    sh.setSelection(0, 0, 1, 1);
    interaction._copySelection(true);
    sh.setSelection(2, 2, 1, 1);
    interaction.pasteValues([['H']]);
    expect(sh.getHyperlink(0, 0)).toBeNull();
    expect((sh.getHyperlink(2, 2) as any)?.url).toBe(
      'https://example.com/cut1',
    );
    // OFF dt.2,2: { value, hyperlink } — the raw CUT path writes no style record (probe2 ui-cut-hl)
    const cell = (sh.toJSON().data.dataTable['2'] ?? {})['2'] as any;
    expect(cell.value).toBe('H');
    expect(cell.style).toBeUndefined();
    expect(cell.hyperlink.url).toBe('https://example.com/cut1');
  });

  it('a UI copy keeps the source hyperlink and materialises the target style (probe2 ui-copy-hl)', () => {
    const { sheet: sh, interaction } = attached();
    sh.setValue(0, 0, 'H');
    sh.setHyperlink(0, 0, { url: 'https://example.com/cut2', tooltip: 'tip2' });
    sh.setSelection(0, 0, 1, 1);
    interaction._copySelection(false);
    sh.setSelection(2, 2, 1, 1);
    interaction.pasteValues([['H']]);
    expect((sh.getHyperlink(0, 0) as any)?.url).toBe(
      'https://example.com/cut2',
    );
    expect((sh.getHyperlink(2, 2) as any)?.url).toBe(
      'https://example.com/cut2',
    );
    const cell = (sh.toJSON().data.dataTable['2'] ?? {})['2'] as any;
    expect([
      cell.style.hAlign,
      cell.style.vAlign,
      cell.style.themeFont,
      cell.style.imeMode,
    ]).toEqual([3, 0, 'Body', 1]);
  });
});

describe('TASK 140 ClipboardPasting pasteData.text for an all-empty block', () => {
  // Battery keys `ui-header-full-row` / `ui-header-full-col` (both sides, dump
  // `.probe/t140/t136-*-full.json`): copying a whole row/column of EMPTY cells puts `\r\n` on the
  // clipboard, and the trial's ClipboardPasting/ClipboardPasted announce exactly that text, while
  // a non-empty block announces the re-encoded grid (`ui-tile-single`: clipboard `S\r\n` → `S`).
  it('announces the raw clipboard text when the parsed grid re-encodes to nothing', () => {
    const { sheet: sh, interaction } = attached();
    const log = listen(sh);
    sh.setActiveCell(3, 3);
    sh.setSelection(3, 3, 1, 1);
    interaction.pasteValues([['']], undefined, undefined, '\r\n');
    const pasting = log.find((x) => x.ev === 'ClipboardPasting')!;
    const pasted = log.find((x) => x.ev === 'ClipboardPasted')!;
    expect(pasting.pdText).toBe('\r\n');
    expect(pasted.pdText).toBe('\r\n');
  });

  it('keeps announcing the re-encoded grid for a non-empty block (ui-tile-single)', () => {
    const { sheet: sh, interaction } = attached();
    const log = listen(sh);
    sh.setActiveCell(2, 1);
    sh.setSelection(2, 1, 1, 1);
    interaction.pasteValues([['S']], undefined, undefined, 'S\r\n');
    expect(log.find((x) => x.ev === 'ClipboardPasting')!.pdText).toBe('S');
    expect(sh.getValue(2, 1)).toBe('S');
  });
});
