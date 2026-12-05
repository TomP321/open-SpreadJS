// @vitest-environment jsdom
/**
 * TASK 112 item 3 (Windows clipboard): what Excel for Windows puts on the clipboard and what the
 * trial keeps from it. Every expectation below is the value/format/style measured on the official
 * trial (`apps/designer-compare` `?side=official&platform=win`, `.probe/t112` clipboard scans).
 * Paired UI gate: `apps/designer-compare/test/task112-excel-clipboard.spec.ts`.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import type { Interaction } from '../lib/interaction.ts';
import {
  detectPastedText,
  parseExcelHtml,
} from '../lib/features/paste-excel.ts';
import { dateToSerial } from '../lib/formatter.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

const { Workbook } = GC.Spread.Sheets;

stubCanvas2d();

type ViewLike = { root: HTMLElement; interaction?: unknown; sheet?: unknown };
function attached(): {
  wb: InstanceType<typeof Workbook>;
  sheet: InstanceType<typeof GC.Spread.Sheets.Worksheet>;
  interaction: Interaction;
} {
  const host = document.createElement('div');
  Object.defineProperties(host, {
    clientWidth: { configurable: true, value: 640 },
    clientHeight: { configurable: true, value: 480 },
  });
  document.body.append(host);
  const wb = new Workbook(host);
  const sheet = wb.getActiveSheet();
  const view = sheet._view() as unknown as ViewLike | undefined;
  return { wb, sheet, interaction: view!.interaction as Interaction };
}

function clipboardEvent(
  type: string,
  data: Record<string, string> = {},
): Event {
  const store = new Map<string, string>(Object.entries(data));
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'clipboardData', {
    value: {
      setData: (t: string, v: string) => void store.set(t, v),
      getData: (t: string) => store.get(t) ?? '',
    },
  });
  return event;
}

/** A realistic Excel `text/html` payload: class styles with mso-number-format, merges, fonts. */
const EXCEL_HTML = [
  '<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><style id="WorkbookStyles">',
  '.s1{border:none;font-family:Calibri;}',
  '.s2{border:none;mso-number-format:"\\$"\\#,\\#\\#0\\.00;}',
  '.s3{border:none;mso-number-format:"0\\.00\\%";}',
  '.a2{border:none;text-align:right;}',
  '.a3{border:none;vertical-align:top;background:#ffff00;}',
  '.a4{border:none;font-style:italic;text-decoration:underline;}',
  '</style></head><body><table border=0 cellspacing=0>',
  '<tr><td class=s1 colspan=2 height=20>Q1 Report</td></tr>',
  '<tr><td class=s1 x:num="1234.5">1,234.50</td><td class=s3 x:num="0.125">12.50%</td></tr>',
  '<tr><td class=s2 x:num="9876.543">$9,876.54</td><td class=s1 x:str style="color:#00ff00;font-weight:700"><font color="#ff0000">red</font></td></tr>',
  '<tr><td class=a1>left</td><td class=a2>right</td></tr>',
  '<tr><td class=a3 x:num="45678">12/31/2024</td><td class=a4>ital</td></tr>',
  '<tr><td class=s1 rowspan=2>tall</td><td class=s1>x2</td></tr>',
  '<tr><td class=s1>y2</td></tr>',
  '</table></body></html>',
].join('\n');

describe('TASK 112 Excel clipboard: value/format re-detection (trial-measured)', () => {
  it('re-types the numbers, dates and times the trial recognises, with its display formats', () => {
    expect(detectPastedText('1,234')).toEqual({
      value: 1234,
      formatter: '#,##0',
    });
    expect(detectPastedText('1,234.50')).toEqual({
      value: 1234.5,
      formatter: '#,##0.00',
    });
    expect(detectPastedText('1,234.5')).toEqual({
      value: 1234.5,
      formatter: '#,##0.00',
    });
    expect(detectPastedText('1,000,000.000')).toEqual({
      value: 1000000,
      formatter: '#,##0.00',
    });
    expect(detectPastedText('12.50%')).toEqual({
      value: 0.125,
      formatter: '0.00%',
    });
    expect(detectPastedText('$9,876.54')).toEqual({
      value: 9876.54,
      formatter: '$#,##0.00;[Red]($#,##0.00)',
    });
    expect(detectPastedText('($1,234.56)')).toEqual({
      value: -1234.56,
      formatter: '#,##0.00',
    });
    expect(detectPastedText('1e5')).toEqual({
      value: 100000,
      formatter: '0.00E+00',
    });
    expect(detectPastedText('12/31/2024')).toEqual({
      value: new Date(2024, 11, 31),
      formatter: 'M/d/yyyy',
    });
    expect(detectPastedText('12/31/2024 3:45 PM')).toEqual({
      value: new Date(2024, 11, 31, 15, 45),
      formatter: 'M/d/yyyy h:mm',
    });
    // The trial stores the bare time as the serial 0.65625 (measured), i.e. on the epoch day
    // 1899-12-30; TASK 115 re-measured that epoch (serial 0.5 = 1899-12-30 12:00). Pinned as the
    // serial the trial reports, not as our internal Date.
    expect(
      detectPastedText('3:45 PM'),
      'the bare time lands on the trial serial 0.65625',
    ).toEqual({ value: new Date(1899, 11, 30, 15, 45), formatter: 'h:mm tt' });
    expect(detectPastedText('10-5')).toEqual({
      value: new Date(new Date().getFullYear(), 9, 5),
      formatter: 'd-mmm',
    });
    // A leading sign makes it a formula for the trial (stored text `-42.5`, value -42.5).
    expect(detectPastedText('-42.5')).toEqual({
      value: -42.5,
      formula: '-42.5',
    });
    expect(detectPastedText('+7')).toEqual({ value: 7, formula: '+7' });
  });
  it('keeps plain numbers general and en-US-invalid number text as text', () => {
    expect(detectPastedText('42')).toEqual({ value: 42, formatter: '' });
    expect(detectPastedText('00123')).toEqual({ value: 123, formatter: '' });
    expect(detectPastedText('12.345')).toEqual({
      value: 12.345,
      formatter: '',
    });
    expect(detectPastedText('1.234,56')).toEqual({
      value: '1.234,56',
      formatter: '',
    });
    expect(detectPastedText('1.234.567')).toEqual({
      value: '1.234.567',
      formatter: '',
    });
    expect(detectPastedText('5/12')).toBeUndefined(); // not a date the trial recognises
    expect(detectPastedText('red')).toBeUndefined();
    expect(detectPastedText('')).toBeUndefined();
    expect(detectPastedText('=1+2')).toBeUndefined(); // the editor's formula path handles these
  });
});

describe('TASK 112 Excel clipboard: HTML table grid', () => {
  it('walks colspan/rowspan like the trial: value on the anchor, style on every grid position', () => {
    const grid = parseExcelHtml(EXCEL_HTML);
    expect(grid, 'the table parses').toBeTruthy();
    expect(grid!.length, 'seven grid rows').toBe(7);
    expect(grid![0].length, 'the widest row is two columns').toBe(2);
    expect(grid![0][0].text).toBe('Q1 Report');
    expect(
      grid![0][1].text,
      'the cell covered by the colspan carries no value',
    ).toBeNull();
    expect(grid![0][0].span, 'the colspan is a merge').toEqual({
      rowCount: 1,
      colCount: 2,
    });
    expect(grid![0][1].style?.font, 'it does carry the merged cell style').toBe(
      '12px Calibri',
    );
    expect(grid![1].map((cell) => cell.text)).toEqual(['1,234.50', '12.50%']);
    expect(grid![1][1].style?.formatter).toBe('0.00%');
    expect(grid![2][0].style?.formatter).toBe('"$"#,##0.00'); // mso escapes removed
    expect(grid![2][1].style?.foreColor, 'a <font color> stays verbatim').toBe(
      '#ff0000',
    );
    expect(grid![2][1].style?.fontWeight).toBe('700');
    expect(grid![3][1].style?.hAlign, 'text-align:right').toBe(2);
    expect(grid![4][0].style?.vAlign, 'vertical-align:top').toBe(0);
    expect(
      grid![4][0].style?.backColor,
      'a CSS colour normalises to rgb like the trial',
    ).toBe('rgb(255, 255, 0)');
    expect(grid![4][1].style?.fontStyle).toBe('italic');
    expect(grid![4][1].style?.textDecoration, 'text-decoration:underline').toBe(
      1,
    );
    expect(grid![5][0].text).toBe('tall');
    expect(
      grid![6][0].text,
      'the rowspan-covered cell carries no value',
    ).toBeNull();
    expect(
      grid![6][1].text,
      'the row below continues after the covered column',
    ).toBe('y2');
    expect(parseExcelHtml('<html><body>no table</body></html>')).toBeNull();
  });
});

describe('TASK 112 Excel clipboard through the real paste path', () => {
  it('pastes values, number formats and styles, keeps merges away, and undoes as one step', () => {
    const { wb, sheet, interaction } = attached();
    sheet.setRowCount(40);
    sheet.setActiveCell(8, 0);
    sheet.setSelection(8, 0, 1, 1);
    interaction.keyboardSink.dispatchEvent(
      clipboardEvent('paste', {
        'text/html': EXCEL_HTML,
        'text/plain': 'Q1 Report\t\n1,234.50\t12.50%\n',
      }),
    );
    expect(sheet.getValue(8, 0), 'the merged header keeps its value').toBe(
      'Q1 Report',
    );
    expect(sheet.getValue(8, 1), 'the covered cell stays empty').toBeNull();
    expect(
      sheet.getValue(9, 0),
      'displayed text decides the value, not x:num',
    ).toBe(1234.5);
    expect(sheet.getFormatter(9, 0)).toBe('#,##0.00');
    expect(sheet.getValue(9, 1)).toBe(0.125);
    expect(sheet.getFormatter(9, 1)).toBe('0.00%');
    expect(sheet.getValue(10, 0)).toBe(9876.54);
    expect(sheet.getFormatter(10, 0)).toBe('"$"#,##0.00');
    const red = sheet.getActualStyle(10, 1);
    expect(red.foreColor).toBe('#ff0000'); // the clipboard's <font color>, kept verbatim like the trial
    expect(red.fontWeight).toBe('700');
    expect(
      sheet.getActualStyle(9, 0).wordWrap,
      'the trial wraps pasted text',
    ).toBe(true);
    expect(
      sheet.getActualStyle(9, 0).font,
      'its paste font is 9 pt with the HTML family',
    ).toBe('12px Calibri');
    expect(
      sheet.getActualStyle(9, 0).vAlign,
      'pasted cells sit in the middle',
    ).toBe(1);
    expect(
      sheet.getActualStyle(11, 1).hAlign,
      'text-align:right survives as hAlign',
    ).toBe(2);
    expect(sheet.getValue(11, 1)).toBe('right');
    expect(
      sheet.getValue(12, 0) instanceof Date,
      'the pasted date becomes a date',
    ).toBe(true);
    expect(sheet.getFormatter(12, 0)).toBe('M/d/yyyy');
    expect(sheet.getValue(13, 1)).toBe('x2');
    expect(
      sheet.getValue(14, 1),
      'rowspan shifts the row below by one column',
    ).toBe('y2');
    expect(sheet.getValue(14, 0)).toBeNull();
    expect(
      JSON.stringify(
        sheet
          .getSpans(new GC.Spread.Sheets.Range(8, 0, 7, 2))
          .map((x) => [x.row, x.col, x.rowCount, x.colCount]),
      ),
      'colspan/rowspan come back as merges, like the trial',
    ).toBe(
      JSON.stringify([
        [8, 0, 1, 2],
        [13, 0, 2, 1],
      ]),
    );
    expect(
      JSON.stringify(sheet.getSelections()),
      'the pasted block is selected',
    ).toBe('[{"row":8,"col":0,"rowCount":7,"colCount":2}]');
    wb.undoManager().undo();
    expect(sheet.getValue(9, 0), 'undo restores the values').toBeNull();
    expect(
      sheet.getSpans(new GC.Spread.Sheets.Range(8, 0, 7, 2)).length,
      'undo removes the pasted merges',
    ).toBe(0);
    expect(
      sheet.getFormatter(9, 1),
      'undo restores the formats',
    ).toBeUndefined();
    expect(
      sheet.getActualStyle(9, 0).wordWrap,
      'undo restores the styles',
    ).toBeFalsy();
    wb.undoManager().redo();
    expect(sheet.getValue(9, 0), 'redo pastes again').toBe(1234.5);
    expect(sheet.getFormatter(9, 0)).toBe('#,##0.00');
  });

  it('auto-formats a plain tab-separated paste the way the trial does', () => {
    const { sheet, interaction } = attached();
    sheet.setActiveCell(0, 0);
    const text = [
      '1,234',
      '12.50%',
      '$9,876.54',
      '12/31/2024',
      '3:45 PM',
      '-42.5',
      '1.234,56',
      'red',
    ].join('\r\n');
    interaction.keyboardSink.dispatchEvent(
      clipboardEvent('paste', { 'text/plain': text }),
    );
    expect(sheet.getValue(0, 0)).toBe(1234);
    expect(sheet.getFormatter(0, 0)).toBe('#,##0');
    expect(sheet.getValue(1, 0)).toBe(0.125);
    expect(sheet.getFormatter(1, 0)).toBe('0.00%');
    expect(sheet.getValue(2, 0)).toBe(9876.54);
    expect(sheet.getFormatter(2, 0)).toBe('$#,##0.00;[Red]($#,##0.00)');
    expect(sheet.getFormatter(3, 0)).toBe('M/d/yyyy');
    const clock = sheet.getValue(4, 0) as Date;
    // The trial reports serial 0.65625 for `3:45 PM` (measured, paired gate): the time lands on
    // the epoch day 1899-12-30 (TASK 115 re-measured that epoch: serial 0.5 = 1899-12-30 12:00).
    expect(
      clock instanceof Date,
      'a time pastes on the trial epoch day (1899-12-30)',
    ).toBe(true);
    expect([
      clock.getFullYear(),
      clock.getMonth(),
      clock.getDate(),
      clock.getHours(),
      clock.getMinutes(),
    ]).toEqual([1899, 11, 30, 15, 45]);
    expect(
      dateToSerial(clock),
      'the stored serial matches the trial (0.65625)',
    ).toBe(0.65625);
    expect(sheet.getFormatter(4, 0)).toBe('h:mm tt');
    expect(sheet.getValue(5, 0)).toBe(-42.5);
    expect(
      sheet.getFormula(5, 0),
      'a leading sign is stored as a formula, like the trial',
    ).toBe('-42.5');
    expect(sheet.getValue(6, 0), 'en-US invalid grouping stays text').toBe(
      '1.234,56',
    );
    expect(sheet.getValue(7, 0)).toBe('red');
    expect(sheet.getFormatter(7, 0), 'text keeps General').toBeUndefined();
  });

  it('is CRLF-safe: a Windows clipboard (CRLF) still re-types values and formats', () => {
    // DEVIATION, kept on purpose (measured `.probe/t112`): the trial splits the plain-text flavour
    // on `\n` and keeps the trailing `\r` on the cell text, so with real Windows CRLF data its paste
    // auto-formatter never fires — the cells land as bare numbers (`1234.5`) and `3:45 PM` even
    // resolves to 1899-12-30 (serial -0.34375). Excel for Windows itself formats such a paste, so
    // ours recognises the same patterns whichever line ending the clipboard uses.
    const { sheet, interaction } = attached();
    sheet.setActiveCell(0, 0);
    interaction.keyboardSink.dispatchEvent(
      clipboardEvent('paste', {
        'text/plain': '1,234.50\r\n12.50%\r\n12/31/2024\r\n3:45 PM\r\n',
      }),
    );
    expect(sheet.getValue(0, 0)).toBe(1234.5);
    expect(sheet.getFormatter(0, 0)).toBe('#,##0.00');
    expect(sheet.getValue(1, 0)).toBe(0.125);
    expect(sheet.getFormatter(1, 0)).toBe('0.00%');
    expect(sheet.getFormatter(2, 0)).toBe('M/d/yyyy');
    expect(sheet.getFormatter(3, 0)).toBe('h:mm tt');
    // The trial keeps the auto-format in the cell STYLE (`getStyle(50,0)` is null on a clean cell,
    // a Style with only `formatter` set after a formatter lands — measured on the trial), so the
    // style must exist here too; "no HTML style invented" means nothing but the formatter in it.
    const style = sheet.getStyle(0, 0);
    expect(
      style,
      'the auto-formatter writes the cell style, like the trial',
    ).toBeTruthy();
    expect(style!.formatter).toBe('#,##0.00');
    expect(
      style!.backColor,
      'no HTML style is invented for a plain-text paste',
    ).toBeFalsy();
    expect(
      style!.foreColor,
      'no HTML style is invented for a plain-text paste',
    ).toBeFalsy();
    expect(
      style!.fontWeight,
      'no HTML style is invented for a plain-text paste',
    ).toBeFalsy();
  });

  it('copies Excel-compatible text/plain and text/html payloads', () => {
    const { sheet, interaction } = attached();
    sheet.setValue(0, 0, 'Region');
    sheet.setValue(0, 1, 120);
    sheet.setValue(1, 0, 'North');
    sheet.setValue(1, 1, 1234.5);
    sheet.setFormatter(1, 1, '#,##0.00');
    sheet.setStyle(
      0,
      0,
      Object.assign(new GC.Spread.Sheets.Style(), {
        fontWeight: 'bold',
        backColor: 'rgb(220, 230, 241)',
      }),
    );
    sheet.setSelection(0, 0, 2, 2);
    const event = clipboardEvent('copy');
    interaction.keyboardSink.dispatchEvent(event);
    const data = (
      event as unknown as { clipboardData: { getData: (t: string) => string } }
    ).clipboardData;
    // TASK 125: measured on the trial (Chromium AND Firefox, `.probe/t125-p13.log`), the payload
    // ends with a CRLF after the LAST row too — "like Excel" literally, so the final CRLF is part
    // of the contract this test asserts.
    // TASK 136 (battery key ui-comment-date-copy, `.probe/t136/batt3-official.json`): the text
    // flavour carries the DISPLAYED text — `1234.5` with `#,##0.00` copies as `1,234.50`.
    expect(
      data.getData('text/plain'),
      'tab separated, CRLF lines, displayed text, like Excel',
    ).toBe('Region\t120\r\nNorth\t1,234.50\r\n');
    const html = data.getData('text/html');
    expect(html, 'an HTML table so Excel keeps the shape').toContain(
      '<table gc-sjs-clipboard="true" style="min-width:1px;min-height:1px;">',
    );
    expect(html.match(/<td/g)?.length, 'one cell per grid position').toBe(4);
    // TASK 136 (battery key ui-copy-paste-basic): the official flavour is a full HTML document with
    // deduplicated class styles `.sjs1{…}` — see the exact measured string in
    // test/task136-clipboard.test.ts.
    expect(
      html,
      'the cell style travels with the cell, in pt like the trial',
    ).toContain('background-color:rgb(220, 230, 241)');
    expect(html).toContain('font:bold 11.00pt Calibri');
    expect(html).toContain('1,234.50');
    expect(html).toContain('white-space:nowrap');
    expect(html).toContain('vertical-align:top');
  });

  it('copies merged cells like the trial does (rowSpan/colSpan attrs, covered cells absent)', () => {
    const { sheet, interaction } = attached();
    sheet.setValue(0, 0, 'wide');
    sheet.addSpan(0, 0, 1, 2);
    sheet.setSelection(0, 0, 1, 2);
    const event = clipboardEvent('copy');
    interaction.keyboardSink.dispatchEvent(event);
    const html = (
      event as unknown as { clipboardData: { getData: (t: string) => string } }
    ).clipboardData.getData('text/html');
    // TASK 136 (battery key ui-style-matrix): the trial writes `<td rowSpan=2 colSpan=2 class="…">`
    // (camelCase, unquoted) and NO tds for the covered positions — no `same-cell` filler.
    expect(html).toContain('colSpan=2 class=');
    expect(html.match(/<td/g)?.length).toBe(1);
    expect(html.match(/mso-data-placement/g)?.length ?? 0).toBe(0);
  });

  it("round-trips the trial's own copy payload (inline styles, pt fonts, nowrap cells)", () => {
    // Black-box payload captured from the trial's Ctrl+C (`.probe/t112`): every `<td>` carries its
    // style inline, the font in pt, and the header keeps `font: bold 9pt Calibri`.
    const trial =
      '<table gc-sjs-clipboard="true" style="min-width: 1px;"><tbody>' +
      '<tr><td class="sjs1" style="background-color: rgb(220, 230, 241); font: bold 9pt Calibri; white-space: nowrap; vertical-align: top;">Region</td>' +
      '<td class="sjs2" style="background-color: rgb(220, 230, 241); font: 11pt Calibri; white-space: nowrap; vertical-align: top;">Q1</td></tr>' +
      '<tr><td class="sjs3" style="font: 11pt Calibri; white-space: nowrap; vertical-align: top;">North</td>' +
      '<td class="sjs3" style="font: 11pt Calibri; white-space: nowrap; vertical-align: top;">1,234.50</td></tr>' +
      '</tbody></table>';
    const { sheet, interaction } = attached();
    sheet.setActiveCell(5, 0);
    interaction.keyboardSink.dispatchEvent(
      clipboardEvent('paste', {
        'text/html': trial,
        'text/plain': 'Region\tQ1\r\nNorth\t1,234.50',
      }),
    );
    expect(sheet.getValue(5, 0)).toBe('Region');
    expect(sheet.getActualStyle(5, 0).backColor).toBe('rgb(220, 230, 241)');
    expect(
      sheet.getActualStyle(5, 0).font,
      'the pt size becomes px, the weight survives',
    ).toBe('700 12px Calibri');
    expect(sheet.getActualStyle(6, 1).font).toBe('14.6667px Calibri');
    expect(sheet.getValue(6, 1), 'the displayed text decides the value').toBe(
      1234.5,
    );
    expect(sheet.getFormatter(6, 1)).toBe('#,##0.00');
    expect(sheet.getActualStyle(5, 0).vAlign, 'vertical-align:top').toBe(0);
    expect(
      sheet.getActualStyle(5, 0).wordWrap,
      'white-space:nowrap does not wrap',
    ).toBeFalsy();
  });
});
