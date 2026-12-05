// @vitest-environment jsdom
/*
 * TASK 147 — the status-bar zoom controls are not removed when the bar's own context menu
 * switches them off. Battery keys: `status.zoom.controls` (the official keeps the
 * `.gc-statusbar-slider-btn` / `.gc-statusbar-slider-add-btn` / `.gc-statusbar-zoom-panel`
 * nodes at zero size — `sliderText` still reads "100%" — while ours used to unmount them,
 * so the run found nothing on `?side=ours`).
 */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { DesignerContext } from '../lib/store.ts';
import { StatusBar } from '../lib/status-bar.tsx';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value: () => null,
  configurable: true,
});

function makeDesigner(workbook: GC.Spread.Sheets.Workbook) {
  let version = 0;
  const listeners = new Set<() => void>();
  return {
    getWorkbook: () => workbook,
    subscribe: (cb: () => void) => {
      listeners.add(cb);
      return (): void => {
        listeners.delete(cb);
      };
    },
    getVersion: () => version,
    invalidate: () => {
      version++;
      for (const cb of [...listeners]) cb();
    },
    resources: {},
  };
}

describe('status-bar zoom items stay mounted when toggled off (TASK 147)', () => {
  let workbook: GC.Spread.Sheets.Workbook;
  let designer: ReturnType<typeof makeDesigner>;
  let host: HTMLElement;
  let root: ReturnType<typeof createRoot>;

  beforeEach(() => {
    workbook = new GC.Spread.Sheets.Workbook();
    workbook.setSheetCount(1);
    designer = makeDesigner(workbook);
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    act(() =>
      root.render(
        React.createElement(
          DesignerContext.Provider,
          { value: designer as never },
          React.createElement(StatusBar),
        ),
      ),
    );
  });

  afterEach(() => {
    act(() => root.unmount());
    host.remove();
    workbook.destroy?.();
  });

  const zoomItem = (): HTMLElement | null =>
    host.querySelector('.gc-statusbar-zoom-value');
  const sliderGroup = (): HTMLElement | null =>
    host.querySelector('.gc-statusbar-zoom-group');
  const toggleRow = (label: string): HTMLElement => {
    const row = [
      ...document.body.querySelectorAll<HTMLElement>('[role="menuitem"]'),
    ].find((el) => el.getAttribute('aria-label') === label);
    if (!row) throw new Error(`no status-bar menu row ${label}`);
    return row;
  };
  const openMenu = (): void => {
    const bar = host.querySelector<HTMLElement>('.gc-statusbar')!;
    act(() => {
      bar.dispatchEvent(
        new MouseEvent('contextmenu', {
          bubbles: true,
          cancelable: true,
          clientX: 100,
          clientY: 700,
        }),
      );
    });
  };

  it('zoom value + slider render with the defaults and the panel reads 100%', () => {
    expect(zoomItem()).toBeTruthy();
    expect(sliderGroup()).toBeTruthy();
    expect(zoomItem()!.className).not.toContain('gc-statusbar-off');
    expect(sliderGroup()!.className).not.toContain('gc-statusbar-off');
    expect(host.querySelector('.gc-statusbar-zoom-panel')!.textContent).toBe(
      '100%',
    );
  });

  it('toggling Zoom and Zoom Slider off keeps the nodes (zero size) and their text, like the trial', () => {
    openMenu();
    act(() => toggleRow('Zoom').click());
    openMenu();
    act(() => toggleRow('Zoom Slider').click());
    expect(zoomItem()).toBeTruthy();
    expect(sliderGroup()).toBeTruthy();
    expect(zoomItem()!.className).toContain('gc-statusbar-off');
    expect(sliderGroup()!.className).toContain('gc-statusbar-off');
    // The nodes keep their text content (the trial's sliderText probe still reads "100%").
    expect(host.querySelector('.gc-statusbar-zoom-panel')!.textContent).toBe(
      '100%',
    );
    expect(host.querySelector('button[aria-label="Zoom Out"]')).toBeTruthy();
    expect(host.querySelector('button[aria-label="Zoom In"]')).toBeTruthy();
  });

  it('toggling them back on clears the zero-size class', () => {
    openMenu();
    act(() => toggleRow('Zoom').click());
    openMenu();
    act(() => toggleRow('Zoom').click());
    expect(zoomItem()!.className).not.toContain('gc-statusbar-off');
  });
});
