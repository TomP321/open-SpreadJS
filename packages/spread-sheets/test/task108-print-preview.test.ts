// @vitest-environment jsdom
/*
 * TASK 108 item 1 (print preview): the core exposes the backstage print-preview
 * primitives on the `GC.Spread.Sheets.Print` namespace through the hidden
 * symbol hook `Symbol.for('@sheetsmith/print-preview-api')` — the same
 * non-enumerable-hook pattern the IO file parser uses, so the public namespace
 * (and its key list) stays contract-only. The Designer's backstage Print page
 * renders its live preview through this hook.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const HOOK = Symbol.for('@sheetsmith/print-preview-api');

interface PreviewApi {
  collectPrintPages(
    workbook: unknown,
    sheetIndexes: number[],
  ): {
    sheetIndex: number;
    sheet: unknown;
    pages: { paperSize: { width: number; height: number } }[];
  }[];
  collectPrintImages(sheet: unknown): string[];
  sheetPrintModels(sheet: unknown): unknown[];
  loadPrintImages(sources: string[]): Promise<Record<string, HTMLImageElement>>;
  paintPrintPage(
    ctx: unknown,
    sheet: unknown,
    page: unknown,
    images: Record<string, HTMLImageElement>,
    pageCount: number,
  ): void;
}

function previewApi(): PreviewApi {
  const ns = GC.Spread.Sheets.Print as unknown as Record<symbol, unknown>;
  const api = ns[HOOK];
  expect(
    api,
    'the core installs the print-preview hook on GC.Spread.Sheets.Print',
  ).toBeTruthy();
  return api as PreviewApi;
}

describe('TASK 108 print-preview hook', { retry: 0 }, () => {
  it('is non-enumerable: Object.keys(Print) stays contract-only', () => {
    expect(Object.keys(GC.Spread.Sheets.Print)).not.toContain(HOOK.toString());
    expect(Object.getOwnPropertySymbols(GC.Spread.Sheets.Print)).toContain(
      HOOK,
    );
  });
  it('exposes the preview primitives', () => {
    const api = previewApi();
    for (const member of [
      'collectPrintPages',
      'collectPrintImages',
      'sheetPrintModels',
      'loadPrintImages',
      'paintPrintPage',
    ] as const) {
      expect(typeof api[member], member).toBe('function');
    }
  });
  it('paginates a data-filled sheet into paper-sized pages', async () => {
    const host = document.createElement('div');
    host.style.cssText = 'width:800px;height:560px';
    const wb = new GC.Spread.Sheets.Workbook(host, { sheetCount: 1 });
    const sheet = wb.getActiveSheet();
    for (let r = 0; r < 20; r++)
      for (let c = 0; c < 6; c++) sheet.setValue(r, c, r * 6 + c);
    const api = previewApi();
    const runs = api.collectPrintPages(wb, [0]);
    expect(runs.length).toBe(1);
    expect(runs[0].sheetIndex).toBe(0);
    expect(runs[0].pages.length).toBeGreaterThanOrEqual(1);
    const page = runs[0].pages[0];
    // Letter portrait at 96 dpi.
    expect(page.paperSize.width).toBe(816);
    expect(page.paperSize.height).toBe(1056);
    expect(api.sheetPrintModels(sheet).length).toBe(runs[0].pages.length);
    expect(api.collectPrintImages(sheet)).toEqual([]);
    await expect(api.loadPrintImages([])).resolves.toEqual({});
    // Painting into a recording context must run through the whole page without throwing.
    const calls: string[] = [];
    const ctx = new Proxy({} as Record<string, unknown>, {
      get: (_t, key) => {
        if (key === 'measureText') return () => ({ width: 8 });
        if (key === 'createLinearGradient' || key === 'createPattern')
          return () => ({ addColorStop: () => undefined });
        return (...args: unknown[]) => {
          calls.push(String(key));
          void args;
        };
      },
      set: (_t, key) => {
        calls.push('set:' + String(key));
        return true;
      },
    });
    api.paintPrintPage(ctx, sheet, page, {}, runs[0].pages.length);
    expect(calls).toContain('fillRect');
    wb.destroy();
  });
});
