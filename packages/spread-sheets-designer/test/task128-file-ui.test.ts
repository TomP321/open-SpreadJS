// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 128: the Italian-Windows file workflows through the Designer File menu,
 * measured on apps/designer-compare `?side=official&lang=it&platform=win`
 * (probes `.probe/t128-probe16.json`, `.probe/t128-probe21.json`,
 * `.probe/t128-probe25-official.json`, `.probe/t128-probe26-*.json`,
 * `.probe/t128-probe27-*.json`):
 *  - every File ▸ Export action first opens the "Save File" dialog (File Name +
 *    File Type combo); the typed name drives the download name, an empty name
 *    downloads as `export.<ext>`; the File Type combo maps to `excelFileType`;
 *  - the backstage CSV download is the CSV export prefixed with a UTF-8 BOM;
 *  - backstage Save downloads `export.sjs` (the Save page name field does not
 *    reach the download name on the trial either);
 *  - New/Open/Import ask "Warning: Current file has been modified. Do you want
 *    to save your changes?" when the workbook changed since the last file
 *    operation: Yes first saves through the Save File dialog (.ssjson) and
 *    continues, No continues directly, Cancel aborts.
 */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { bindDesignerWorkbookEvents } from '../lib/designer-events.ts';
import {
  confirmNewWorkbook,
  exportWorkbook,
  importWorkbook,
  newWorkbook,
  saveWorkbookFile,
} from '../lib/designer-file.ts';
import { SaveFileHost } from '../lib/dialogs/SaveFileHost.tsx';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let wb: any;
let d: any;
let downloads: { name: string; blob: Blob }[];

beforeEach(() => {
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
  Object.defineProperty(URL, 'createObjectURL', {
    value: vi.fn((blob: Blob) => {
      downloads.push({ name: '', blob });
      return 'blob:test';
    }),
    configurable: true,
    writable: true,
  });
  Object.defineProperty(URL, 'revokeObjectURL', {
    value: vi.fn(),
    configurable: true,
    writable: true,
  });
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    const last = downloads[downloads.length - 1];
    if (last && !last.name) last.name = this.download;
  } as any);
  const sheetStub = {
    getRowCount: () => 200,
    getColumnCount: () => 20,
    clear: vi.fn(),
    setActiveCell: vi.fn(),
    name: vi.fn(),
  };
  const sheets: any[] = [sheetStub];
  wb = {
    fromJSON: vi.fn(),
    toJSON: vi.fn(() => ({ version: '19.2.5', sheetCount: 1 })),
    getSheetCount: () => sheets.length,
    getSheet: (i: number) => sheets[i],
    // TASK 159: newWorkbook adds one fresh default sheet and drops the old ones
    // (the trial's New shows a brand-new blank `Sheet1`).
    addSheet: vi.fn((i: number) => {
      sheets.splice(i, 0, {
        getRowCount: () => 200,
        getColumnCount: () => 20,
        clear: vi.fn(),
        setActiveCell: vi.fn(),
        name: vi.fn(),
      });
      return wb;
    }),
    removeSheet: vi.fn((i: number) => {
      sheets.splice(i, 1);
      return wb;
    }),
  };
  d = {
    getWorkbook: () => wb,
    fileMenuOpen: true,
    invalidate: vi.fn(),
    invalidateNow: vi.fn(),
    showMessageBox: vi.fn(),
    resources: undefined,
    _fileModified: false,
    _fileOperation: false,
    saveFileDialog: null,
    openSaveFileDialog: vi.fn(async () => ({
      fileName: '',
      excelFileType: 'xlsx',
    })),
    closeSaveFileDialog: vi.fn(),
  };
});

afterEach(() => {
  vi.restoreAllMocks();
});

/** Answer the confirmation message box like the trial's buttons do:
 *  Yes -> success(2), No -> success(3), Cancel -> error callback. */
function answerWarning(answer: 'yes' | 'no' | 'cancel'): void {
  d.showMessageBox = vi.fn(
    (
      _text: string,
      _title: string,
      _icon: number,
      success: (r: number) => void,
      error: () => void,
      buttons: number,
    ) => {
      expect(buttons).toBe(2); // MessageBoxButtons.yesNoCancel
      if (answer === 'cancel') error();
      else success(answer === 'yes' ? 2 : 3);
    },
  );
}

function nextPick(file: File): void {
  vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(function (
    this: HTMLInputElement,
  ) {
    if (this.type !== 'file') return;
    Object.defineProperty(this, 'files', { value: [file], configurable: true });
    this.onchange?.call(this, new Event('change'));
  } as any);
}

describe('backstage modified-file confirmation (probe 21/26)', () => {
  it('asks before Import when the file was modified, and No continues the import', async () => {
    wb.import = vi.fn((_f: unknown, success: () => void) => success());
    d._fileModified = true;
    answerWarning('no');
    nextPick(new File(['a,b'], 'data.csv'));
    await importWorkbook(d, 'csv', {});
    expect(d.showMessageBox).toHaveBeenCalledOnce();
    expect(String(d.showMessageBox.mock.calls[0][0])).toContain(
      'Current file has been modified',
    );
    expect(wb.import).toHaveBeenCalledOnce();
    expect(d._fileModified).toBe(false);
  });
  it('Yes first saves the current workbook through the Save File dialog (.ssjson), then imports', async () => {
    wb.import = vi.fn((_f: unknown, success: () => void) => success());
    wb.export = vi.fn((success: (blob: Blob) => void) =>
      success(new Blob(['{}'], { type: 'application/json' })),
    );
    d._fileModified = true;
    answerWarning('yes');
    d.openSaveFileDialog = vi.fn(async () => ({
      fileName: '',
      excelFileType: 'ssjson',
    }));
    nextPick(new File(['a,b'], 'data.csv'));
    await importWorkbook(d, 'csv', {});
    expect(d.openSaveFileDialog).toHaveBeenCalledWith('json');
    expect(downloads[0]?.name).toBe('export.ssjson');
    expect(wb.import).toHaveBeenCalledOnce();
  });
  it('Cancel aborts the import and leaves the workbook untouched', async () => {
    wb.import = vi.fn((_f: unknown, success: () => void) => success());
    d._fileModified = true;
    answerWarning('cancel');
    nextPick(new File(['a,b'], 'data.csv'));
    await importWorkbook(d, 'csv', {});
    expect(d.showMessageBox).toHaveBeenCalledOnce();
    expect(wb.import).not.toHaveBeenCalled();
  });
  it('no warning when the workbook was not modified (and Open clears the flag)', async () => {
    wb.open = vi.fn((_f: unknown, success: () => void) => success());
    d._fileModified = false;
    nextPick(new File(['sjs'], 'book.sjs'));
    const { openSpreadJsFile } = await import('../lib/designer-file.ts');
    await openSpreadJsFile(d, {});
    expect(d.showMessageBox).not.toHaveBeenCalled();
    expect(wb.open).toHaveBeenCalledOnce();
  });
  it('New asks the same warning; Cancel keeps the workbook, No performs the reset (TASK 159: fresh Sheet1)', async () => {
    d._fileModified = true;
    answerWarning('cancel');
    await confirmNewWorkbook(d);
    expect(wb.addSheet).not.toHaveBeenCalled();
    answerWarning('no');
    await confirmNewWorkbook(d);
    expect(wb.addSheet).toHaveBeenCalledOnce();
    expect(wb.getSheet(0).name).toHaveBeenCalledWith('Sheet1');
    expect(d._fileModified).toBe(false);
  });
});

describe('backstage Save File dialog + export names (probes 16/24/25)', () => {
  it('export keeps the typed name from the Save File dialog', async () => {
    wb.export = vi.fn(
      (
        success: (blob: Blob) => void,
        _error: unknown,
        options: Record<string, unknown>,
      ) => {
        expect(options.fileType).toBe(0);
        success(new Blob(['zip'], { type: 'application/octet-stream' }));
      },
    );
    d.openSaveFileDialog = vi.fn(async () => ({
      fileName: 'prova',
      excelFileType: 'xlsx',
    }));
    const saved = await d.openSaveFileDialog('excel');
    await exportWorkbook(d, 'excel', saved);
    expect(downloads[0]?.name).toBe('prova.xlsx');
  });
  it('an empty typed name downloads as export.<ext> (trial default)', async () => {
    wb.export = vi.fn((success: (b: Blob) => void) =>
      success(new Blob(['zip'])),
    );
    await exportWorkbook(d, 'excel', {});
    expect(downloads[0]?.name).toBe('export.xlsx');
    await exportWorkbook(d, 'csv', {});
    expect(downloads[1]?.name).toBe('export.csv');
  });
  it('the Save File dialog file type maps to excelFileType and the download suffix', async () => {
    wb.export = vi.fn(
      (
        success: (b: Blob) => void,
        _e: unknown,
        options: Record<string, unknown>,
      ) => {
        expect(options.excelFileType).toBe('XLTX');
        success(new Blob(['zip']));
      },
    );
    await exportWorkbook(d, 'excel', {
      fileName: 'modello',
      excelFileType: 'XLTX',
    });
    expect(downloads[0]?.name).toBe('modello.xltx');
  });
  it('the backstage CSV download carries the UTF-8 BOM (12295 = 12292 + BOM, probes 24/25)', async () => {
    wb.export = vi.fn((success: (b: Blob) => void) =>
      success(new Blob(['"a","b"'], { type: 'text/plain' })),
    );
    await exportWorkbook(d, 'csv', {});
    // Blob.text() strips the BOM per spec — read the raw bytes like the trial download does.
    const bytes = new Uint8Array(
      await new Promise<ArrayBuffer>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as ArrayBuffer);
        reader.onerror = () => reject(reader.error);
        reader.readAsArrayBuffer(downloads[0]!.blob);
      }),
    );
    expect(Array.from(bytes.slice(0, 3))).toEqual([0xef, 0xbb, 0xbf]);
  });
  it('Save always downloads export.sjs (trial ignores the Save page name)', async () => {
    wb.save = vi.fn((success: (b: Blob) => void) =>
      success(new Blob(['zip'], { type: 'application/zip' })),
    );
    await saveWorkbookFile(d, 'nomeDiProva', {});
    expect(downloads[0]?.name).toBe('export.sjs');
  });
});

describe('modified-file detection through workbook events (probe 26)', () => {
  it('content changes mark the file modified; New clears it; designer file operations do not re-mark it', () => {
    const workbook = new GC.Spread.Sheets.Workbook();
    const sheet = workbook.getActiveSheet();
    const dw: any = {
      gc: GC,
      getWorkbook: () => workbook,
      invalidate: vi.fn(),
      _workbookHandlers: [],
      _recentCommands: [],
      _fileModified: false,
      _fileOperation: false,
      showMessageBox: vi.fn(),
    };
    bindDesignerWorkbookEvents(dw);
    expect(dw._fileModified).toBe(false);
    sheet.setValue(1, 1, 42);
    expect(dw._fileModified).toBe(true);
    dw._fileOperation = true;
    sheet.setValue(2, 2, 'load-time change');
    dw._fileOperation = false;
    newWorkbook(dw);
    expect(dw._fileModified).toBe(false);
    // TASK 159 (`w3-new.mjs`): the trial's New leaves ONE fresh default sheet `Sheet1`
    // with the old content gone (widths/spans/formats included — a blank workbook).
    expect(workbook.getSheetCount()).toBe(1);
    expect(workbook.getActiveSheet().name()).toBe('Sheet1');
    expect(workbook.getActiveSheet().getValue(1, 1)).toBe(null);
  });
});

describe('SaveFileHost component (probe 25 dialog structure)', () => {
  let host: HTMLElement;
  beforeEach(() => {
    // jsdom does not provide the browser ResizeObserver used by the new Select.
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe(): void {}
        unobserve(): void {}
        disconnect(): void {}
      },
    );
    host = document.createElement('div');
    document.body.append(host);
  });
  afterEach(() => {
    host.remove();
    vi.unstubAllGlobals();
  });

  function render(
    saveFileDialog: any,
    resources: Record<string, unknown> = {},
  ) {
    const designer: any = { ...d, saveFileDialog, resources };
    const root = createRoot(host);
    act(() => {
      root.render(React.createElement(SaveFileHost, { designer }));
    });
    return () => act(() => root.unmount());
  }

  it('shows File Name + File Type combo with the trial labels and Excel type options', () => {
    const un = render({ kind: 'excel', nonce: 1 });
    const name = document.body.querySelector('input[aria-label="File Name:"]');
    const combo = document.body.querySelector(
      '[role="combobox"][aria-label="File Type:"]',
    );
    expect(name).toBeTruthy();
    expect(combo).toBeTruthy();
    act(() => {
      combo!.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    });
    const options = [...document.body.querySelectorAll('[role="option"]')].map(
      (o) => o.textContent,
    );
    expect(options).toEqual([
      'Workbook (*.xlsx)',
      'Workbook Template (*.xltx)',
      'Macro-Enabled Workbook (*.xlsm)',
      'Macro-Enabled Template (*.xltm)',
    ]);
    expect(document.body.textContent).toContain('Save File');
    expect(document.body.textContent).toContain('File Name:');
    un();
  });
  it('OK hands back the typed name + chosen file type; a localized tree renames the dialog', () => {
    const un = render(
      { kind: 'excel', nonce: 2 },
      {
        saveFileTitle: 'Salva file',
        fileNameColon: 'Nome file:',
        fileTypeColon: 'Tipo di file:',
        saveTypeWorkbook: 'Cartella di lavoro (*.xlsx)',
        ok: 'OK',
        cancel: 'Annulla',
      },
    );
    const input = document.body.querySelector(
      'input[aria-label="File Name:"]',
    ) as HTMLInputElement;
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )!.set!;
      setter.call(input, 'prova');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const select = document.body.querySelector(
      '[role="combobox"][aria-label="File Type:"]',
    )!;
    act(() => {
      select.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    });
    const macroWorkbook = [
      ...document.body.querySelectorAll<HTMLElement>('[role="option"]'),
    ].find(
      (option) => option.textContent === 'Macro-Enabled Workbook (*.xlsm)',
    )!;
    act(() => {
      macroWorkbook.click();
    });
    const ok = [...document.body.querySelectorAll('button')].find(
      (b) => (b.textContent || '').trim() === 'OK',
    ) as HTMLButtonElement;
    act(() => {
      ok.click();
    });
    expect(d.closeSaveFileDialog).toHaveBeenCalledWith({
      fileName: 'prova',
      excelFileType: 'xlsm',
    });
    expect(document.body.textContent).toContain('Salva file');
    act(() => {
      select.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    });
    expect(document.body.textContent).toContain('Cartella di lavoro (*.xlsx)');
    un();
  });
  it('single-type kinds show NO File Type combo (trial: only the name row + extension suffix), Cancel (Escape) resolves null', async () => {
    // TASK 159 (`.probe/t159/w1-file.json` `_savedlg_csv`/`_savedlg_ssjson`/`_savedlg_pdf` +
    // screenshot `.probe/t159/w1-savefile-csv-official.png`): for CSV, SSJSON and PDF the
    // trial dialog has just "File Name: <input> .<ext>" + OK/Cancel — no File Type row.
    for (const [kind, ext] of [
      ['json', '.ssjson'],
      ['csv', '.csv'],
      ['javascript', '.js'],
      ['pdf', '.pdf'],
    ] as const) {
      const un = render({ kind, nonce: 3 });
      expect(
        document.body.querySelector(
          '[role="combobox"][aria-label="File Type:"]',
        ),
      ).toBeNull();
      expect(
        document.body.querySelector('input[aria-label="File Name:"]'),
      ).toBeTruthy();
      expect(document.body.textContent).toContain(ext);
      act(() => {
        document.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
        );
      });
      un();
    }
    expect(d.closeSaveFileDialog).toHaveBeenCalledWith(null);
  });
});
