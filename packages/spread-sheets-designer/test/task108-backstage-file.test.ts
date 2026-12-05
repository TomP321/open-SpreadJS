// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 108 item 1 (File menu / backstage): the backstage Open/Import/Export/Save
 * flows. Expectations follow the official backstage observed black-box on
 * apps/designer-compare `?side=official` (TASK 108):
 *  - Open: .sjs through the IO add-in's `workbook.open` with the mapped options
 *    (Include Styles/Formulas default on, Full Calculation -> fullRecalc);
 *    without the add-in the same button still loads SpreadJS JSON text;
 *  - Import: Excel -> import(file, fileType 0 + password), CSV -> fileType 2,
 *    SpreadJS JSON -> fileType 1; missing add-in answers the plugin message box;
 *  - Export: xlsx/csv through `export`, PDF through `savePDF` (sheet chooser ->
 *    sheetIndex, 'All' -> undefined), JSON/JS core-only fallback through `toJSON`;
 *  - Save: .sjs through `save`, file name `<input>.sjs`;
 *  - every export/save downloads the produced blob through a temporary anchor.
 * No IO add-in is loaded in jsdom — the add-in methods are stubbed on the
 * workbook, exactly what the add-in install does in the browser.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  downloadBlob,
  exportWorkbook,
  importWorkbook,
  newWorkbook,
  openFile,
  openSpreadJsFile,
  saveFile,
  saveWorkbookFile,
} from '../lib/designer-file.ts';

interface FakeWb {
  open?: any;
  import?: any;
  export?: any;
  save?: any;
  savePDF?: any;
  fromJSON: any;
  toJSON: any;
  getSheetCount: any;
  getSheet: any;
  addSheet?: any;
  removeSheet?: any;
}

let wb: FakeWb;
let sheetStub: any;
let d: any;
let downloads: { name: string; blob: Blob }[];
let createObjectURL: ReturnType<typeof vi.fn>;

beforeEach(() => {
  // jsdom's Blob/File may lack .text(); polyfill it with FileReader (vitest jsdom).
  if (!Blob.prototype.text) {
    Object.defineProperty(Blob.prototype, 'text', {
      configurable: true,
      value(this: Blob) {
        return new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(reader.error);
          reader.readAsText(this);
        });
      },
    });
  }
  downloads = [];
  createObjectURL = vi.fn((blob: Blob) => {
    downloads.push({ name: '', blob });
    return 'blob:test';
  });
  Object.defineProperty(URL, 'createObjectURL', {
    value: createObjectURL,
    configurable: true,
    writable: true,
  });
  Object.defineProperty(URL, 'revokeObjectURL', {
    value: vi.fn(),
    configurable: true,
    writable: true,
  });
  // Record the download name from the temporary anchor instead of navigating.
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    const last = downloads[downloads.length - 1];
    if (last && !last.name) last.name = this.download;
  } as any);
  wb = {
    fromJSON: vi.fn(),
    toJSON: vi.fn(() => ({ version: '19.2.5', sheetCount: 1 })),
    getSheetCount: vi.fn(() => 1),
    getSheet: vi.fn(() => sheetStub),
  };
  sheetStub = {
    getRowCount: () => 200,
    getColumnCount: () => 20,
    clear: vi.fn(),
    setActiveCell: vi.fn(),
  };
  d = {
    getWorkbook: () => wb,
    fileMenuOpen: true,
    invalidate: vi.fn(),
    showMessageBox: vi.fn(),
    resources: undefined,
  };
});

afterEach(() => {
  vi.restoreAllMocks();
});

/** Supplies a file to the next native picker (the backstage creates an
 *  unattached <input type=file>; we capture the element and fire onchange). */
function nextPick(file: File): void {
  // Patch click() on file inputs: when the backstage calls input.click(),
  // answer with the chosen file through onchange (jsdom shows no dialog).
  vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(function (
    this: HTMLInputElement,
  ) {
    if (this.type !== 'file') return;
    Object.defineProperty(this, 'files', { value: [file], configurable: true });
    this.onchange?.call(this, new Event('change'));
  });
}

function jsonFile(name: string, data: unknown): File {
  return new File([JSON.stringify(data)], name, { type: 'application/json' });
}

describe('backstage Open', () => {
  it('routes .sjs through the IO add-in with the mapped options', async () => {
    const open = vi.fn(
      (
        _file: unknown,
        success: () => void,
        _error: unknown,
        options: Record<string, unknown>,
      ) => {
        expect(options).toMatchObject({
          includeStyles: true,
          includeFormulas: true,
        });
        success();
      },
    );
    wb.open = open;
    nextPick(new File(['sjs'], 'book.sjs'));
    await openSpreadJsFile(d, {
      includeStyles: true,
      includeFormulas: true,
      fullCalculation: true,
    });
    expect(open).toHaveBeenCalledOnce();
    expect((open.mock.calls[0] as any)[3]).toMatchObject({ fullRecalc: true });
    expect(d.fileMenuOpen).toBe(false);
  });
  it('falls back to SpreadJS JSON when the add-in is not installed', async () => {
    nextPick(jsonFile('book.ssjson', { sheetCount: 3 }));
    await openSpreadJsFile(d);
    expect(wb.fromJSON).toHaveBeenCalledWith({ sheetCount: 3 });
    expect(d.fileMenuOpen).toBe(false);
  });
  it('reports the add-in error through the Open message box', async () => {
    wb.open = (
      _file: unknown,
      _success: unknown,
      error: (e: unknown) => void,
    ) => error({ errorCode: 1, errorMessage: 'Incorrect file format.' });
    nextPick(new File(['nope'], 'book.sjs'));
    await openSpreadJsFile(d);
    expect(d.showMessageBox).toHaveBeenCalledTimes(1);
    expect(String(d.showMessageBox.mock.calls[0][0])).toContain(
      'Incorrect file format.',
    );
    expect(d.fileMenuOpen).toBe(true);
  });
  it('generic openFile routes .xlsx to the Excel import path', async () => {
    const imp = vi.fn(
      (
        _file: unknown,
        _success: unknown,
        _error: unknown,
        options: Record<string, unknown>,
      ) => {
        expect(options.fileType).toBe(0);
        (_success as () => void)();
      },
    );
    wb.import = imp;
    nextPick(new File(['binary'], 'book.xlsx'));
    // openFile opens the picker without awaiting: the click mock re-enters with the file.
    await openFile(d);
    // xlsx imports do not await before the picker resolves; the import ran with fileType 0:
    await vi.waitFor(() => expect(imp).toHaveBeenCalledOnce());
  });
});

describe('backstage Import', () => {
  it('maps Excel import flags (password, full recalc, incremental load)', async () => {
    const imp = vi.fn(
      (
        _file: unknown,
        _success: unknown,
        _error: unknown,
        options: Record<string, unknown>,
      ) => {
        expect(options).toMatchObject({
          fileType: 0,
          password: 'pw',
          fullRecalc: true,
          incrementalLoad: true,
          includeStyles: true,
          includeFormulas: true,
        });
        (_success as () => void)();
      },
    );
    wb.import = imp;
    nextPick(new File(['x'], 'book.xlsx'));
    await importWorkbook(d, 'excel', {
      password: 'pw',
      fullCalculation: true,
      incrementalLoad: true,
    });
    expect(imp).toHaveBeenCalledOnce();
  });
  it('maps CSV and JSON imports to their file types', async () => {
    const imp = vi.fn((_f: unknown, success: () => void) => success());
    wb.import = imp;
    nextPick(new File(['a,b'], 'data.csv'));
    await importWorkbook(d, 'csv', {});
    expect((imp.mock.calls[0] as any)[3]).toMatchObject({ fileType: 2 });
    nextPick(jsonFile('book.json', { x: 1 }));
    await importWorkbook(d, 'json', {});
    expect((imp.mock.calls[1] as any)[3]).toMatchObject({ fileType: 1 });
  });
  it('without the add-in answers the plugin message box (never silent)', async () => {
    nextPick(new File(['x'], 'book.xlsx'));
    await importWorkbook(d, 'excel', {});
    expect(d.showMessageBox).toHaveBeenCalledTimes(1);
    expect(String(d.showMessageBox.mock.calls[0][0])).toContain('plugin');
  });
});

describe('backstage Export', () => {
  it('exports xlsx through the add-in and downloads <name>.xlsx', async () => {
    wb.export = (
      _success: (blob: Blob) => void,
      _error: unknown,
      options: Record<string, unknown>,
    ) => {
      expect(options).toMatchObject({
        fileType: 0,
        includeStyles: true,
        saveAsView: true,
      });
      _success(new Blob(['zip'], { type: 'application/octet-stream' }));
    };
    await exportWorkbook(d, 'excel', { saveAsView: true });
    expect(downloads[0]?.name).toBe('export.xlsx');
  });
  it('maps the CSV fields to the add-in csv options', async () => {
    wb.export = (
      _success: (blob: Blob) => void,
      _error: unknown,
      options: Record<string, unknown>,
    ) => {
      expect(options).toMatchObject({
        fileType: 2,
        range: { row: 1, column: 2, rowCount: 3, colCount: 4 },
        columnDelimiter: ';',
      });
      _success(new Blob(['x'], { type: 'text/plain' }));
    };
    await exportWorkbook(d, 'csv', {
      row: '1',
      column: '2',
      rowCount: '3',
      columnCount: '4',
      columnDelimiter: ';',
    });
    expect(downloads[0]?.name).toBe('export.csv');
  });
  it('exports PDF through savePDF with the document info and sheet chooser', async () => {
    const pdf = vi.fn(
      (
        success: (blob: Blob) => void,
        _error: unknown,
        options: Record<string, unknown>,
        sheetIndex: number | undefined,
      ) => {
        expect(options).toMatchObject({
          title: 'T',
          author: 'A',
          subject: 'S',
          keywords: 'K',
        });
        expect(sheetIndex).toBe(1);
        success(new Blob(['%PDF'], { type: 'application/pdf' }));
      },
    );
    wb.savePDF = pdf;
    await exportWorkbook(d, 'pdf', {
      title: 'T',
      author: 'A',
      subject: 'S',
      keywords: 'K',
      sheet: '1',
    });
    expect(downloads[0]?.name).toBe('export.pdf');
    pdf.mockClear();
    await exportWorkbook(d, 'pdf', { sheet: 'all' });
    expect((pdf.mock.calls[0] as any)[3]).toBeUndefined();
  });
  it('core-only fallback exports the workbook JSON (and a JS wrapper)', async () => {
    await exportWorkbook(d, 'json', {});
    expect(downloads[0]?.name).toBe('export.ssjson');
    expect(await downloads[0]?.blob.text()).toMatch(/"sheetCount":\s*1/);
    await exportWorkbook(d, 'javascript', { fileName: 'Book1' });
    expect(downloads[1]?.name).toBe('Book1.js');
    expect(await downloads[1]?.blob.text()).toContain('var workbook = ');
  });
});

describe('backstage Save', () => {
  it('saves .sjs through the add-in with the flag mapping', async () => {
    wb.save = (
      success: (blob: Blob) => void,
      _error: unknown,
      options: Record<string, unknown>,
    ) => {
      expect(options).toMatchObject({
        includeStyles: true,
        includeFormulas: true,
        saveR1C1Formula: true,
      });
      success(new Blob(['sjs'], { type: 'application/zip' }));
    };
    await saveWorkbookFile(d, 'My Book', { saveR1C1Formula: true });
    expect(downloads[0]?.name).toBe('export.sjs');
    expect(d.fileMenuOpen).toBe(false);
  });
  it('without the add-in answers the plugin message box', async () => {
    await saveWorkbookFile(d, 'x', {});
    expect(d.showMessageBox).toHaveBeenCalledTimes(1);
    expect(String(d.showMessageBox.mock.calls[0][0])).toContain('plugin');
  });
  it('the legacy saveFile still downloads the ssjson copy', () => {
    saveFile(d, true);
    expect(downloads[0]?.name).toBe('workbook-copy.ssjson');
  });
});

describe('backstage New + download plumbing', () => {
  it('New resets to ONE fresh default sheet named "Sheet1" (TASK 159 trial probe) and closes the backstage', () => {
    const fresh = {
      getRowCount: () => 200,
      getColumnCount: () => 20,
      clear: vi.fn(),
      setActiveCell: vi.fn(),
      name: vi.fn(),
    };
    const sheets: any[] = [sheetStub];
    wb.addSheet = vi.fn((i: number) => {
      sheets.splice(i, 0, fresh);
      return wb;
    });
    wb.removeSheet = vi.fn((i: number) => {
      sheets.splice(i, 1);
      return wb;
    });
    wb.getSheetCount = vi.fn(() => sheets.length);
    wb.getSheet = vi.fn((i: number) => sheets[i]);
    newWorkbook(d);
    expect(wb.addSheet).toHaveBeenCalledOnce();
    expect(wb.removeSheet).toHaveBeenCalledTimes(1); // the old sheet is dropped, never the only one left
    expect(sheets[0]).toBe(fresh);
    expect(fresh.name).toHaveBeenCalledWith('Sheet1');
    expect(d.fileMenuOpen).toBe(false);
  });
  it('downloadBlob revokes the object URL after the click', () => {
    vi.useFakeTimers();
    downloadBlob(new Blob(['x']), 'a.bin');
    expect(URL.createObjectURL).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(1);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:test');
    vi.useRealTimers();
  });
});
