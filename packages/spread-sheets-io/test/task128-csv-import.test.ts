// @vitest-environment jsdom
/**
 * TASK 128: CSV import/export through the IO add-in (`Workbook.import`/`export` with
 * `fileType: 2`) must store/display exactly what the trial stores for an Italian-Excel
 * CSV (`;` separator, decimal comma, dd/mm/yyyy dates, quoted fields) — the same rules
 * core `setCsv`/`getCsv` implement (probes `.probe/t128-probe2-both.json`,
 * `.probe/t128-probe9.json`, `.probe/t128-probe10.json`, `.probe/t128-probe11.json`).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { GC } from '../../spread-sheets/lib/main.ts';
import { install } from '../lib/install.ts';

install(GC as never);

const { Workbook } = GC.Spread.Sheets;
const { CultureManager } = GC.Spread.Common;

afterEach(() => {
  CultureManager.culture('en-us');
});

const importCsv = (
  book: object,
  content: BlobPart,
  options: Record<string, unknown>,
) =>
  new Promise<{ ok: boolean; err?: string }>((resolve) => {
    const file = new Blob([content]);
    (
      book as unknown as {
        import(
          f: Blob,
          ok: () => void,
          err: (e: { errorMessage?: string }) => void,
          o: object,
        ): void;
      }
    ).import(
      file,
      () => resolve({ ok: true }),
      (e) => resolve({ ok: false, err: String(e?.errorMessage ?? e) }),
      options,
    );
  });

describe('CSV import (fileType 2) under it-IT', () => {
  it('stores the trial values, types and culture texts', async () => {
    CultureManager.culture('it-it');
    const book = new Workbook();
    const csv =
      [
        'Nome;Valore;Data;Note',
        'riga1;3,14;25/11/2026;normale',
        'riga2;1.234,56;01/02/2020;"con ; punto"',
        'riga3;-15%;1/2/2020;"multi\nlinea"',
        'riga4;12,50%;31/12/1999;"quote ""dentro"""',
        'riga5;àèéìòù €;TRUE;0x10',
        'riga7;1e3;;',
      ].join('\r\n') + '\r\n';
    const result = await importCsv(book, csv, {
      fileType: 2,
      rowDelimiter: '\r\n',
      columnDelimiter: ';',
    });
    expect(result).toEqual({ ok: true });
    const sheet = book.getActiveSheet();
    expect(sheet.getValue(1, 1)).toBe(3.14);
    expect(sheet.getValue(2, 1)).toBe(1234.56);
    expect(sheet.getValue(1, 2) instanceof Date).toBe(true);
    expect((sheet.getValue(1, 2) as Date).getMonth()).toBe(10);
    expect((sheet.getValue(2, 2) as Date).getMonth()).toBe(1); // 01/02/2020 = 1 February
    expect(sheet.getValue(3, 1)).toBe(-0.15);
    expect(sheet.getValue(4, 1)).toBe(0.125);
    expect(sheet.getValue(6, 1)).toBe(1000);
    expect(sheet.getText(2, 1)).toBe('1.234,56');
    expect(sheet.getText(4, 1)).toBe('12,50%');
    expect(sheet.getText(6, 1)).toBe('1,00E+03');
    expect(sheet.getText(2, 3)).toBe('con  punto'); // the trial consumes `;` inside quotes
    expect(sheet.getText(3, 3)).toBe('multi\nlinea'); // the row delimiter inside quotes survives
    expect(sheet.getText(4, 3)).toBe('quote "dentro"');
  });

  it('decodes UTF-8 (BOM stripped) and honors the encoding option like the trial', async () => {
    CultureManager.culture('it-it');
    const book = new Workbook();
    // caf<U+00E9> written as Windows-1252 bytes.
    const w1252 = Uint8Array.from([
      0x63, 0x61, 0x66, 0xe9, 0x3b, 0x32, 0x2c, 0x35, 0x0d, 0x0a,
    ]);
    expect(
      await importCsv(book, w1252, { fileType: 2, columnDelimiter: ';' }),
    ).toEqual({ ok: true });
    expect(book.getActiveSheet().getValue(0, 0)).toBe('caf\ufffd'); // default UTF-8 decode, like the trial
    expect(book.getActiveSheet().getValue(0, 1)).toBe(2.5);
    expect(
      await importCsv(book, w1252, {
        fileType: 2,
        columnDelimiter: ';',
        encoding: 'System',
      }),
    ).toEqual({ ok: true }); // trial: no error, same decode
    expect(book.getActiveSheet().getValue(0, 0)).toBe('caf\ufffd');
    expect(
      await importCsv(book, w1252, {
        fileType: 2,
        columnDelimiter: ';',
        encoding: 'windows-1252',
      }),
    ).toEqual({ ok: true });
    expect(book.getActiveSheet().getValue(0, 0)).toBe('café');
    expect(
      await importCsv(book, '\ufeffcaf\xe9;2,5\r\n', {
        fileType: 2,
        columnDelimiter: ';',
      }),
    ).toEqual({ ok: true });
    expect(book.getActiveSheet().getValue(0, 0)).toBe('caf\xe9'); // UTF-8 BOM stripped
  });

  it('unclosed quotes follow the trial (no error): line-start swallows, mid-line discards', async () => {
    const book = new Workbook();
    expect(
      await importCsv(book, '"unclosed\r\n', {
        fileType: 2,
        columnDelimiter: ';',
      }),
    ).toEqual({ ok: true });
    expect(book.getActiveSheet().getValue(0, 0)).toBe('unclosed');
    expect(
      await importCsv(book, 'x;"abc\r\nd;e\r\n', {
        fileType: 2,
        columnDelimiter: ';',
      }),
    ).toEqual({ ok: true });
    const sheet = book.getActiveSheet();
    expect(sheet.getValue(0, 0)).toBe('x');
    expect(sheet.getValue(0, 1)).toBeNull();
    expect(sheet.getValue(1, 0)).toBeNull();
  });

  it('exports the full default range quoted with CRLF and no BOM, like the trial', async () => {
    CultureManager.culture('it-it');
    const book = new Workbook();
    await importCsv(book, 'Nome;Valore\r\nriga1;3,14\r\nriga2;12,50%\r\n', {
      fileType: 2,
      rowDelimiter: '\r\n',
      columnDelimiter: ';',
    });
    const blob = await new Promise<Blob>((resolve, reject) =>
      (
        book as unknown as {
          export(
            ok: (b: Blob) => void,
            err: (e: unknown) => void,
            o: object,
          ): void;
        }
      ).export(resolve, reject, {
        fileType: 2,
        rowDelimiter: '\r\n',
        columnDelimiter: ';',
      }),
    );
    const text = await new Promise<string>((res) => {
      const reader = new FileReader();
      reader.onload = () => res(String(reader.result));
      reader.readAsText(blob);
    });
    expect(text.charCodeAt(0)).not.toBe(0xfeff);
    const pad = (a: string[]) =>
      [...a, ...Array.from({ length: 20 - a.length }, () => '""')].join(';');
    const lines = text.split('\r\n');
    expect(lines[0]).toBe(pad(['"Nome"', '"Valore"']));
    expect(lines[1]).toBe(pad(['"riga1"', '"3,14"']));
    expect(lines[2]).toBe(pad(['"riga2"', '"12,50%"']));
    expect(lines.length).toBe(201); // 200 sheet rows + trailing CRLF — same line count as the trial export
  });
});
