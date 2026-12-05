// @vitest-environment jsdom
/**
 * TASK 128: CSV import/export like an Italian Excel user — the trial-measured
 * `Worksheet.setCsv` / `Worksheet.getCsv` semantics under the `it-IT` culture with the
 * active `it` calc language package (probes `.probe/t128-probe2.json` … `.probe/t128-probe11.json`,
 * both sides of apps/designer-compare with `?lang=it&platform=win`).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const { Worksheet, Workbook } = GC.Spread.Sheets;
const { CultureManager } = GC.Spread.Common;
const LanguagePackages = GC.Spread.CalcEngine.LanguagePackages;

// jsdom has no 2D backend: stub it the way the other DOM feature tests do, so a real
// Workbook gets its renderer.
(globalThis as Record<string, unknown>).CanvasRenderingContext2D ??= class {};
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value() {
    return new Proxy(
      {},
      {
        get: (t, k: string) => {
          if (k in t) return (t as Record<string, unknown>)[k];
          if (k === 'measureText')
            return (s: unknown) => ({ width: String(s).length * 6 });
          if (k === 'createLinearGradient' || k === 'createRadialGradient')
            return () => ({ addColorStop: () => undefined });
          return (...a: unknown[]) => void a;
        },
        set: (t, k: string, v) => {
          (t as Record<string, unknown>)[k] = v;
          return true;
        },
      },
    );
  },
  configurable: true,
});

function useIt() {
  CultureManager.culture('it-it');
  LanguagePackages.languagePackages('it');
}

afterEach(() => {
  CultureManager.culture('en-us');
  LanguagePackages.languagePackages('');
});

describe('setCsv under it-IT (Italian Excel CSV: `;`, decimal comma, dd/mm/yyyy)', () => {
  it('stores the trial values, types, formats and texts', () => {
    useIt();
    const sheet = new Worksheet('IT');
    const text =
      [
        'Nome;Valore;Data;Note',
        'riga1;3,14;25/11/2026;normale',
        'riga2;1.234,56;01/02/2020;"con ; punto"',
        'riga3;-15%;1/2/2020;"multi\nlinea"',
        'riga4;12,50%;31/12/1999;"quote ""dentro"""',
        'riga5;àèéìòù €;TRUE;0x10',
        'riga6;;;',
        'riga7;1e3;;',
        'riga8;NaN;;',
      ].join('\r\n') + '\r\n';
    sheet.setCsv(0, 0, text, '\r\n', ';');
    const g = (r: number, c: number) => sheet.getValue(r, c);
    expect(g(1, 1)).toBe(3.14);
    expect(g(2, 1)).toBe(1234.56);
    expect((g(1, 2) as Date).getFullYear()).toBe(2026);
    expect((g(1, 2) as Date).getMonth()).toBe(10); // November — day-first 25/11/2026
    expect((g(2, 2) as Date).getMonth()).toBe(1); // 01/02/2020 is 1 February in it-IT
    expect((g(3, 2) as Date).getDate()).toBe(1);
    expect((g(3, 2) as Date).getMonth()).toBe(1); // 1/2/2020 day-first → 1 February
    expect(g(3, 1)).toBe(-0.15);
    expect(g(4, 1)).toBe(0.125);
    expect(g(5, 1)).toBe('àèéìòù €');
    expect(g(5, 2)).toBe(true);
    expect(g(5, 3)).toBe('0x10');
    expect(g(7, 1)).toBe(1000);
    expect(g(8, 1)).toBe('NaN');
    // The trial texts (culture-formatted): grouped numbers, percent digits, exponent.
    expect(sheet.getText(1, 1)).toBe('3,14');
    expect(sheet.getText(2, 1)).toBe('1.234,56');
    expect(sheet.getText(3, 1)).toBe('-15%');
    expect(sheet.getText(4, 1)).toBe('12,50%');
    expect(sheet.getText(5, 2)).toBe('VERO'); // trial: localized boolean text (`it` package)
    expect(sheet.getText(7, 1)).toBe('1,00E+03');
    expect(sheet.getFormatter(1, 1)).toBeUndefined(); // General cells: the trial reports no formatter
    expect(sheet.getFormatter(2, 1)).toBe('#,##0.00');
    expect(sheet.getFormatter(3, 1)).toBe('0%');
    expect(sheet.getFormatter(4, 1)).toBe('0.00%');
    expect(sheet.getFormatter(7, 1)).toBe('0.00E+00');
  });

  it('formats grouped/percent/exponent fields exactly as the trial displays them', () => {
    useIt();
    const sheet = new Worksheet('IT2');
    sheet.setCsv(
      0,
      0,
      'a;1,234%;1.234;12.345,678;1.234.567,8;123,4;0,5%;2,3456%;1,5%;1.234%\nsecond;9\n',
      '\r\n',
      ';',
    );
    expect(sheet.getValue(0, 1)).toBe(0.01234);
    expect(sheet.getText(0, 1)).toBe('1,23%');
    expect(sheet.getValue(0, 2)).toBe(1234);
    expect(sheet.getText(0, 2)).toBe('1.234');
    expect(sheet.getFormatter(0, 2)).toBe('#,##0');
    expect(sheet.getValue(0, 3)).toBe(12345.678);
    expect(sheet.getText(0, 3)).toBe('12.345,68'); // #,##0.00 → two fraction digits
    expect(sheet.getValue(0, 4)).toBe(1234567.8);
    expect(sheet.getText(0, 4)).toBe('1.234.567,80');
    expect(sheet.getValue(0, 5)).toBe(123.4);
    expect(sheet.getText(0, 5)).toBe('123,4'); // plain decimal stays General (no grouping)
    expect(sheet.getFormatter(0, 5)).toBeUndefined();
    expect(sheet.getText(0, 6)).toBe('0,50%');
    expect(sheet.getText(0, 7)).toBe('2,35%');
    expect(sheet.getText(0, 8)).toBe('1,50%');
    // Trial `.probe/t128-probe7.json`: grouped percents get plain `0%` (`1234%`).
    expect(sheet.getValue(0, 9)).toBe(12.34);
    expect(sheet.getText(0, 9)).toBe('1234%');
    // A lone LF ends the line even though the row delimiter is CRLF; the next line follows.
    expect(sheet.getValue(1, 0)).toBe('second');
    expect(sheet.getValue(1, 1)).toBe(9);
  });

  it('quoted fields: `,` protects, other column delimiters are consumed, multi-char keeps the tail', () => {
    useIt();
    const sheet = new Worksheet('Q');
    const at = (r: number, c: number) => sheet.getValue(r, c);
    sheet.setCsv(0, 0, 'x;"a;b";y', '\r\n', ';');
    expect(at(0, 1)).toBe('ab'); // `"x;y;z"` → `xyz` on the trial
    sheet.setCsv(1, 0, '1,"4,x",2', '\r\n', ',');
    expect(at(1, 1)).toBe('4,x'); // standard CSV path with `,`
    sheet.setCsv(2, 0, 'x\t"a\tb"\ty', '\r\n', '\t');
    expect(at(2, 1)).toBe('ab'); // trial `.probe/t128-probe8.json` tabQuote
    sheet.setCsv(3, 0, 'x||"a||b"||y', 'END', '||');
    expect(at(3, 1)).toBe('a|b'); // first delimiter character eaten, rest kept
    // After a closing quote the remaining characters continue the same field (probe8).
    sheet.setCsv(4, 0, 'x,"a,b";y', '\r\n', ',');
    expect(at(4, 1)).toBe('a,b;y');
  });

  it('drops a leading BOM and handles unclosed quotes like the trial', () => {
    useIt();
    const sheet = new Worksheet('B');
    sheet.setCsv(0, 0, '\uFEFFnome;3,5\r\n', '\r\n', ';');
    expect(sheet.getValue(0, 0)).toBe('nome');
    expect(sheet.getValue(0, 1)).toBe(3.5);
    // `"abc` alone: the whole line is the quoted cell, quotes stripped (probe11).
    sheet.setCsv(2, 0, '"abc', '\r\n', ';');
    expect(sheet.getValue(2, 0)).toBe('abc');
    sheet.setCsv(3, 0, '"abc\r\nd;e', '\r\n', ';');
    expect(sheet.getValue(3, 0)).toBe('abc\r\nde'); // swallows the rest, `;` stripped
    // A quote opened mid-line discards the unterminated field and the rest (probe10/11).
    sheet.setCsv(4, 0, 'x;"abc', '\r\n', ';');
    expect(sheet.getValue(4, 0)).toBe('x');
    expect(sheet.getValue(4, 1)).toBeNull();
    sheet.setCsv(5, 0, 'd;e;"abc', '\r\n', ';');
    expect([
      sheet.getValue(5, 0),
      sheet.getValue(5, 1),
      sheet.getValue(5, 2),
    ]).toEqual(['d', 'e', null]);
  });

  it('getCsv writes the culture-formatted texts, byte-for-byte like the trial', () => {
    useIt();
    const sheet = new Worksheet('G');
    const text =
      [
        'Nome;Valore;Data;Note',
        'riga1;3,14;25/11/2026;normale',
        'riga2;1.234,56;01/02/2020;"con ; punto"',
        'riga3;-15%;1/2/2020;"multi\nlinea"',
        'riga4;12,50%;31/12/1999;"quote ""dentro"""',
        'riga5;àèéìòù €;TRUE;0x10',
        'riga6;;;',
        'riga7;1e3;;',
        'riga8;NaN;;',
      ].join('\r\n') + '\r\n';
    sheet.setCsv(0, 0, text, '\r\n', ';');
    const expected = [
      '"Nome";"Valore";"Data";"Note"',
      '"riga1";"3,14";"25/11/2026";"normale"',
      '"riga2";"1.234,56";"01/02/2020";"con  punto"',
      '"riga3";"-15%";"01/02/2020";"multi\nlinea"',
      '"riga4";"12,50%";"31/12/1999";"quote ""dentro"""',
      '"riga5";"àèéìòù €";"VERO";"0x10"',
      '"riga6";"";"";""',
      '"riga7";"1,00E+03";"";""',
      '"riga8";"NaN";"";""',
    ]
      .map((line) => line + '\r\n')
      .join('');
    expect(sheet.getCsv(0, 0, 9, 4, '\r\n', ';')).toBe(expected);
    expect(sheet.getCsv(0, 0, 9, 4)).toBe(expected.replace(/;/g, '\t'));
  });

  it('boolean display text follows the active language package', () => {
    const sheet = new Worksheet('EN');
    sheet.setValue(0, 0, true);
    sheet.setValue(0, 1, false);
    expect(sheet.getText(0, 0)).toBe('TRUE'); // no active package: the canonical literals
    expect(sheet.getText(0, 1)).toBe('FALSE');
    useIt();
    expect(sheet.getText(0, 0)).toBe('VERO'); // trial `.probe/t128-probe3.json` setValue dump
    expect(sheet.getText(0, 1)).toBe('FALSO');
  });
});

describe('sheet replacement leaves no stale calculation cells (trial `.probe/t128-probe5.json`)', () => {
  it('a formula from replaced content does not reappear when its precedents change', () => {
    const book = new Workbook();
    const sheet = book.getActiveSheet();
    sheet.setValue(3, 1, 10);
    sheet.setFormula(3, 5, 'SUM(B4:E4)');
    expect(sheet.getValue(3, 5)).toBe(10);
    sheet.fromJSON({ name: sheet.name(), rowCount: 10, columnCount: 8 });
    sheet.setValue(3, 1, 20);
    expect(sheet.getValue(3, 5)).toBeNull(); // the trial keeps no phantom
    expect(sheet.getFormula(3, 5)).toBeNull();
    // Formulas carried by the new content are still registered.
    sheet.fromJSON({
      name: sheet.name(),
      rowCount: 10,
      columnCount: 8,
      data: {
        dataTable: { 0: { 0: { value: 2 }, 1: { formula: 'A1+1', value: 3 } } },
      },
    });
    sheet.setValue(0, 0, 40);
    expect(sheet.getValue(0, 1)).toBe(41);
  });
});
