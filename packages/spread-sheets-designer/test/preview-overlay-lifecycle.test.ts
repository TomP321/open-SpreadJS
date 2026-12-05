// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { PrintPreviewPane } from '../lib/backstage/PrintPreviewPane.tsx';
import { DrawOverlay } from '../lib/insert-ui/DrawOverlay.tsx';
import { DesignerContext } from '../lib/store.ts';
import type { DesignerApi, DrawTool } from '../lib/designer-api.ts';
import * as core from '../lib/core-internals.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

it('paints the latest print preview, preserves the pager, and ignores stale image loads', async () => {
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  const workbook = new GC.Spread.Sheets.Workbook();
  const sheet = workbook.getActiveSheet();
  const pages = [
    { paperSize: { width: 600, height: 800 } },
    { paperSize: { width: 800, height: 600 } },
  ];
  const pending: Array<(images: Record<string, HTMLImageElement>) => void> = [];
  const paintPrintPage = vi.fn();
  const previewApi: core.PrintPreviewApiView = {
    collectPrintPages: () => [{ sheetIndex: 0, sheet, pages }],
    collectPrintImages: () => [],
    sheetPrintModels: () => pages,
    loadPrintImages: () => new Promise((resolve) => pending.push(resolve)),
    paintPrintPage,
  };
  const apiSpy = vi
    .spyOn(core, 'printPreviewApiOf')
    .mockReturnValue(previewApi);
  const ctx = { setTransform: vi.fn() };
  // The preview paints through the bridge; only setTransform is used directly on the canvas context.
  const contextSpy = vi
    .spyOn(HTMLCanvasElement.prototype, 'getContext')
    .mockReturnValue(ctx as unknown as CanvasRenderingContext2D);
  // Only these two Designer members are consumed by PrintPreviewPane.
  const designer = { gc: GC, getWorkbook: () => workbook } as DesignerApi;
  const render = (from: string, to: string, tick: number) =>
    act(() =>
      root.render(
        createElement(PrintPreviewPane, {
          d: designer,
          scope: 'active',
          from,
          to,
          tick,
          ofLabel: 'of',
        }),
      ),
    );
  try {
    render('', '', 0);
    render('2', '2', 1);
    expect(pending).toHaveLength(2);
    await act(async () => pending[1]({}));
    expect(paintPrintPage).toHaveBeenLastCalledWith(
      ctx,
      sheet,
      pages[1],
      {},
      1,
    );
    expect(host.textContent).toContain('of 1');
    await act(async () => pending[0]({}));
    expect(paintPrintPage).toHaveBeenCalledOnce();
    expect(host.textContent).toContain('of 1');
    render('', '', 2);
    await act(async () => pending[2]({}));
    expect(paintPrintPage).toHaveBeenLastCalledWith(
      ctx,
      sheet,
      pages[0],
      {},
      2,
    );
    act(() =>
      host
        .querySelector<HTMLButtonElement>('button[aria-label="Next page"]')!
        .click(),
    );
    expect(paintPrintPage).toHaveBeenLastCalledWith(
      ctx,
      sheet,
      pages[1],
      {},
      2,
    );
    expect(
      host.querySelector<HTMLInputElement>('input[aria-label="Page number"]')!
        .value,
    ).toBe('2');
    render('', '', 3);
    await act(async () => pending[3]({}));
    expect(
      host.querySelector<HTMLInputElement>('input[aria-label="Page number"]')!
        .value,
    ).toBe('2');
    render('', '', 4);
    act(() => root.render(null));
    paintPrintPage.mockClear();
    await act(async () => pending[4]({}));
    expect(paintPrintPage).not.toHaveBeenCalled();
  } finally {
    act(() => root.unmount());
    apiSpy.mockRestore();
    contextSpy.mockRestore();
    host.remove();
    workbook.destroy();
  }
});

it('detaches the Escape listener on unmount and restores it on mounting another draw tool', () => {
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  const designer = {
    drawTool: { kind: 'shape', galleryId: 'rectangle' } as DrawTool | null,
    subscribe: () => () => undefined,
    getVersion: () => 0,
    invalidate: vi.fn(),
  };
  const mount = () =>
    act(() =>
      root.render(
        createElement(
          DesignerContext.Provider,
          {
            // This fixture provides the store and tool state used by the overlay.
            value: designer as unknown as DesignerApi,
          },
          createElement(DrawOverlay),
        ),
      ),
    );
  const escape = () =>
    act(() =>
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })),
    );
  try {
    mount();
    expect(host.querySelector('[data-tool="shape"]')).not.toBeNull();
    act(() => root.render(null));
    escape();
    expect(designer.drawTool).not.toBeNull();
    expect(designer.invalidate).not.toHaveBeenCalled();
    mount();
    escape();
    expect(designer.drawTool).toBeNull();
    expect(designer.invalidate).toHaveBeenCalledOnce();
  } finally {
    act(() => root.unmount());
    host.remove();
  }
});
