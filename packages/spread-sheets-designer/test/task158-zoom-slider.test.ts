// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/*
 * TASK 158 item 2 — the status-bar zoom controls answer like the trial's:
 *  * ▸/▾ step by 10 % and the sheet keeps CLEAN values (battery `zoom_in_btn`: the trial
 *    reads back `1.2` after two clicks, ours used to read `1.2000000000000002`);
 *  * the track is a plain CLICK (battery `slider_*` + `.probe/t158/v14.json`: pressing the
 *    track off the knob does nothing until the RELEASE applies the value at the release
 *    point — a press-and-hold drag off the knob changes nothing);
 *  * only a press ON THE KNOB drags live (`.probe/t158/v15.json` knob drag: `live == after`);
 *  * the mapping is the trial's measured grid (`.probe/t158/v15.json` 49-click scan,
 *    `v17.json` integer-px scan, `v16.json` knob scan): pointer → integer px of the 125 px
 *    track → zoom `k/248` (upper half `k = 248 + 12·(px−63)`, lower `k = 65 + 3·px`, plateaus
 *    at both ends), stored rounded to 12 significant digits (trial JSON `3.90322580645`);
 *  * the % panel re-reads the sheet, so any zoom change (wheel, API) shows up.
 */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { DesignerContext } from '../lib/store.ts';
import { StatusBar, zoomSliderValueAt } from '../lib/status-bar.tsx';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value: () => null,
  configurable: true,
});

// jsdom lays everything out at zero size; give the widgets a measurable box (x: 0..125 — the
// trial track is 125 px wide, `.probe/t158/v15.json` `back`).
const RECT = {
  x: 0,
  y: 0,
  top: 0,
  left: 0,
  right: 125,
  bottom: 20,
  width: 125,
  height: 20,
  toJSON: () => ({}),
};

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

describe('status-bar zoom steps, click/drag semantics and grid mapping (TASK 158)', () => {
  let workbook: GC.Spread.Sheets.Workbook;
  let designer: ReturnType<typeof makeDesigner>;
  let host: HTMLElement;
  let root: ReturnType<typeof createRoot>;
  let originalRect: PropertyDescriptor | undefined;

  beforeEach(() => {
    originalRect = Object.getOwnPropertyDescriptor(
      Element.prototype,
      'getBoundingClientRect',
    );
    Object.defineProperty(Element.prototype, 'getBoundingClientRect', {
      value: () => RECT,
      configurable: true,
    });
    workbook = new GC.Spread.Sheets.Workbook();
    workbook.setSheetCount(1);
    designer = makeDesigner(workbook);
    host = document.createElement('div');
    document.body.append(host);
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
    if (originalRect)
      Object.defineProperty(
        Element.prototype,
        'getBoundingClientRect',
        originalRect,
      );
    else
      delete (Element.prototype as unknown as Record<string, unknown>)
        .getBoundingClientRect;
  });

  const sheet = (): any => workbook.getActiveSheet();
  const label = (): string =>
    host.querySelector('.gc-statusbar-zoom-panel')?.textContent ?? '';
  const zoomIn = (): HTMLElement =>
    host.querySelector('button[aria-label="Zoom In"]')!;
  const track = (): HTMLElement =>
    host.querySelector('.gc-statusbar-slider-back')!;
  const knob = (): HTMLElement =>
    host.querySelector('[role="slider"][aria-label="Zoom"]')!;

  it('two ▸ clicks land on exactly 120 % and the panel says so', () => {
    act(() => {
      zoomIn().dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    act(() => {
      zoomIn().dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(sheet().zoom()).toBe(1.2);
    expect(label()).toBe('120%');
  });

  it('the measured grid mapping reproduces the trial click scan', () => {
    // `.probe/t158/v15.json` official clicks at track fractions ×125 px → sheet zoom.
    const at = (px: number) => zoomSliderValueAt(px, 0, 125);
    expect(at(2)).toBe(0.25); // below px 5: the 25 % plateau
    expect(at(5)).toBe(0.322580645161); // g = 80/248
    expect(at(13)).toBe(0.41935483871); // g = 104/248
    expect(at(31)).toBe(0.637096774194); // g = 158/248 (`v17.json` integer scan)
    expect(at(40)).toBe(0.745967741935); // g = 185/248
    expect(at(60)).toBe(1); // g = 248/248 — 100 % at the centre line
    expect(at(62)).toBe(1); // ±2 px 100 % plateau
    expect(at(65)).toBe(1.09677419355); // g = 272/248
    expect(at(93)).toBe(2.45161290323); // g = 608/248 (battery `slider` drag)
    expect(at(123)).toBe(3.90322580645); // battery `slider_right` (drag to right−2)
    expect(at(125)).toBe(4); // g = 992/248
  });

  it('a track press does nothing until the release, which applies the grid value', () => {
    const target = track();
    act(() => {
      target.dispatchEvent(
        new MouseEvent('mousedown', {
          bubbles: true,
          cancelable: true,
          clientX: 60,
        }),
      );
    });
    expect(sheet().zoom()).toBe(1); // press off the knob: the trial stays put
    act(() => {
      document.dispatchEvent(new MouseEvent('mousemove', { clientX: 25 }));
    });
    expect(sheet().zoom()).toBe(1); // …and the hold changes nothing
    act(() => {
      document.dispatchEvent(new MouseEvent('mouseup', { clientX: 123 }));
    });
    expect(sheet().zoom()).toBe(3.90322580645); // the release position (battery right-end)
    expect(label()).toBe('390%');
    // The listener is gone: a later release does nothing.
    act(() => {
      document.dispatchEvent(new MouseEvent('mouseup', { clientX: 40 }));
    });
    expect(sheet().zoom()).toBe(3.90322580645);
  });

  it('a knob press drags live along the grid', () => {
    const target = knob();
    act(() => {
      target.dispatchEvent(
        new MouseEvent('mousedown', {
          bubbles: true,
          cancelable: true,
          clientX: 60,
        }),
      );
    });
    expect(sheet().zoom()).toBe(1);
    act(() => {
      document.dispatchEvent(new MouseEvent('mousemove', { clientX: 93 }));
    });
    expect(sheet().zoom()).toBe(2.45161290323); // live while held (`v15.json` knob drag)
    act(() => {
      document.dispatchEvent(new MouseEvent('mousemove', { clientX: 0 }));
    });
    expect(sheet().zoom()).toBe(0.25); // far left clamps at the 25 % end
    act(() => {
      document.dispatchEvent(new MouseEvent('mouseup', { clientX: 0 }));
    });
    expect(label()).toBe('25%');
    act(() => {
      document.dispatchEvent(new MouseEvent('mousemove', { clientX: 93 }));
    });
    expect(sheet().zoom()).toBe(0.25); // released: no more following
  });

  it('the accessible slider changes zoom with arrow keys and reaches both bounds', () => {
    const press = (key: string, keyCode: number): void => {
      act(() => {
        knob().dispatchEvent(
          new KeyboardEvent('keydown', {
            key,
            keyCode,
            bubbles: true,
            cancelable: true,
          }),
        );
      });
    };
    expect(knob().getAttribute('aria-valuetext')).toBe('100%');
    press('ArrowRight', 39);
    expect(sheet().zoom()).toBeGreaterThan(1);
    press('Home', 36);
    expect(sheet().zoom()).toBe(0.25);
    expect(knob().getAttribute('aria-valuetext')).toBe('25%');
    press('ArrowRight', 39);
    expect(sheet().zoom()).toBeGreaterThan(0.25);
    press('End', 35);
    expect(sheet().zoom()).toBe(4);
    expect(knob().getAttribute('aria-valuetext')).toBe('400%');
    act(() => {
      host
        .querySelector<HTMLButtonElement>('button[aria-label="Zoom Out"]')!
        .click();
    });
    expect(sheet().zoom()).toBe(3.9);
  });

  it('the % panel re-reads the sheet, so a wheel/API zoom shows up after a render', () => {
    act(() => {
      sheet().zoom(1.45);
      designer.invalidate();
    });
    expect(label()).toBe('145%');
  });
});
