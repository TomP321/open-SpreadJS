// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { Backstage } from '../lib/backstage.tsx';
import { DesignerContext, useDesignerVersion } from '../lib/store.ts';
import type { DesignerApi } from '../lib/designer-api.ts';
import { printInfoOf } from '../lib/core-internals.ts';
import * as fileActions from '../lib/designer-file.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value: () => null,
  configurable: true,
});

function fixture(workbook: GC.Spread.Sheets.Workbook, host: HTMLElement) {
  let version = 0;
  const listeners = new Set<() => void>();
  return {
    gc: GC,
    host,
    getWorkbook: () => workbook,
    resources: {},
    fileMenuOpen: true,
    subscribe: (callback: () => void) => {
      listeners.add(callback);
      return () => {
        listeners.delete(callback);
      };
    },
    getVersion: () => version,
    invalidate: () => {
      version++;
      listeners.forEach((callback) => callback());
    },
    openSaveFileDialog: vi.fn(async () => ({
      fileName: 'report',
      excelFileType: 'xlsx',
    })),
  };
}

function MountedBackstage() {
  useDesignerVersion();
  return React.createElement(Backstage);
}

describe('Ant Design backstage', () => {
  let workbook: GC.Spread.Sheets.Workbook;
  let designer: ReturnType<typeof fixture>;
  let host: HTMLElement;
  let root: ReturnType<typeof createRoot>;
  const named = (selector: string, name: string): HTMLElement => {
    const result = [...host.querySelectorAll<HTMLElement>(selector)].find(
      (element) =>
        element.getAttribute('aria-label') === name ||
        element.textContent?.trim() === name,
    );
    expect(result, name).toBeDefined();
    return result!;
  };
  const page = (name: string): void => {
    act(() => named('[role="menuitemradio"]', name).click());
  };
  const button = (name: string): HTMLElement => named('button', name);
  const input = (name: string): HTMLInputElement => {
    const result = host.querySelector<HTMLInputElement>(
      `input[aria-label="${name}"]`,
    );
    expect(result, name).not.toBeNull();
    return result!;
  };
  const edit = (name: string, value: string): void => {
    act(() => {
      const element = input(name);
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )!.set!.call(element, value);
      element.dispatchEvent(new Event('input', { bubbles: true }));
    });
  };
  const chooseFormat = (name: string): void => {
    const label = named('label', name);
    act(() =>
      label.querySelector<HTMLInputElement>('input[type="radio"]')!.click(),
    );
  };

  beforeEach(() => {
    workbook = new GC.Spread.Sheets.Workbook();
    workbook.setSheetCount(2);
    host = document.createElement('div');
    document.body.append(host);
    designer = fixture(workbook, host);
    root = createRoot(host);
    // Provide the subset of the Designer API required by the mounted backstage.
    act(() =>
      root.render(
        React.createElement(
          DesignerContext.Provider,
          { value: designer as unknown as DesignerApi },
          React.createElement(MountedBackstage),
        ),
      ),
    );
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
    workbook.destroy();
    vi.restoreAllMocks();
  });

  it('opens the New action and closes with Back', async () => {
    const create = vi
      .spyOn(fileActions, 'confirmNewWorkbook')
      .mockResolvedValue();
    await act(async () => button('Blank').click());
    expect(create).toHaveBeenCalledExactlyOnceWith(designer);
    act(() => button('Back').click());
    expect(designer.fileMenuOpen).toBe(false);
  });

  it('retains open and save options and passes the checked flags to IO', async () => {
    const open = vi.spyOn(fileActions, 'openSpreadJsFile').mockResolvedValue();
    const save = vi.spyOn(fileActions, 'saveWorkbookFile').mockResolvedValue();
    page('Open');
    const checkbox = () =>
      named('label', 'Include Styles').querySelector<HTMLInputElement>(
        'input',
      )!;
    expect(checkbox().checked).toBe(true);
    const disabled = named(
      'label',
      'Incremental Calculation',
    ).querySelector<HTMLInputElement>('input')!;
    expect(disabled.disabled).toBe(true);
    expect(disabled.indeterminate).toBe(true);
    act(() => checkbox().click());
    page('Save');
    edit('saveFileName', 'book');
    page('Open');
    expect(checkbox().checked).toBe(false);
    await act(async () => button('Open SJS File').click());
    expect(open).toHaveBeenCalledExactlyOnceWith(designer, {
      includeStyles: false,
      includeFormulas: true,
      includeUnusedStyles: true,
    });
    page('Save');
    expect(input('saveFileName').value).toBe('book');
    await act(async () => button('Save').click());
    expect(save).toHaveBeenCalledExactlyOnceWith(designer, 'book', {
      includeStyles: true,
      includeFormulas: true,
    });
  });

  it('retains CSV import settings across format/page changes and decodes row delimiters', async () => {
    const importFile = vi
      .spyOn(fileActions, 'importWorkbook')
      .mockResolvedValue();
    page('Import');
    chooseFormat('CSV File');
    expect(input('Row Delimiter').value).toBe('\\r\\n');
    edit('Column Delimiter', ';');
    chooseFormat('Excel File');
    edit('Password', 'test-password');
    page('New');
    page('Import');
    expect(input('Password').value).toBe('test-password');
    chooseFormat('CSV File');
    expect(input('Column Delimiter').value).toBe(';');
    await act(async () => button('Import CSV File').click());
    expect(importFile).toHaveBeenCalledExactlyOnceWith(designer, 'csv', {
      rowDelimiter: '\r\n',
      columnDelimiter: ';',
      encoding: 'UTF8',
    });
  });

  it('carries CSV export settings through the Save File dialog', async () => {
    const exportFile = vi
      .spyOn(fileActions, 'exportWorkbook')
      .mockResolvedValue();
    page('Export');
    chooseFormat('CSV File');
    edit('Row Count', '12');
    page('Info');
    page('Export');
    expect(input('Row Count').value).toBe('12');
    await act(async () => button('Export CSV File').click());
    expect(designer.openSaveFileDialog).toHaveBeenCalledExactlyOnceWith('csv');
    expect(exportFile).toHaveBeenCalledExactlyOnceWith(
      designer,
      'csv',
      expect.objectContaining({
        rowCount: '12',
        fileName: 'report',
        excelFileType: 'xlsx',
      }),
    );
  });

  it('exports PDF metadata for the selected sheet and retains the selection across formats', async () => {
    const exportFile = vi
      .spyOn(fileActions, 'exportWorkbook')
      .mockResolvedValue();
    page('Export');
    chooseFormat('PDF File');
    edit('Title', 'Report PDF');
    const sheetSelect = input('Choose the sheet to export:');
    await act(async () =>
      sheetSelect.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })),
    );
    const secondSheet = workbook.getSheet(1).name();
    await act(async () => named('[role="option"]', secondSheet).click());
    chooseFormat('SpreadJS JSON (obsolete)');
    chooseFormat('PDF File');
    expect(input('Title').value).toBe('Report PDF');
    await act(async () => button('Export PDF File').click());
    expect(designer.openSaveFileDialog).toHaveBeenCalledExactlyOnceWith('pdf');
    expect(exportFile).toHaveBeenCalledExactlyOnceWith(
      designer,
      'pdf',
      expect.objectContaining({
        title: 'Report PDF',
        sheet: '1',
        fileName: 'report',
      }),
    );
  });

  it('updates workbook document properties and keeps the edited value on returning', () => {
    page('Info');
    edit('Title', 'Quarterly report');
    page('New');
    page('Info');
    expect(input('Title').value).toBe('Quarterly report');
    expect(workbook.docProps.coreDocProps?.title).toBe('Quarterly report');
  });

  it('changes the worksheet print orientation from the settings menu', async () => {
    await act(async () => page('Print'));
    const portrait = [...host.querySelectorAll('button')].find((element) =>
      element.textContent?.includes('Portrait Orientation'),
    )!;
    expect(portrait).toBeDefined();
    await act(async () => portrait.click());
    const landscape = named('[role="menuitemradio"]', 'Landscape Orientation');
    await act(async () => landscape.click());
    expect(printInfoOf(workbook.getActiveSheet()).orientation()).toBe(
      GC.Spread.Sheets.Print.PrintPageOrientation.landscape,
    );
    expect(
      host.querySelector('button[aria-label="Previous page"]'),
    ).not.toBeNull();
    expect(
      host.querySelector('[role="spinbutton"][aria-label="Page number"]'),
    ).not.toBeNull();
  });
});
