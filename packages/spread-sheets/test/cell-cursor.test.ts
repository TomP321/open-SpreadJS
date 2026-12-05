// @vitest-environment jsdom
/* Mouse cursor over the grid. Measured on the official (Playwright, computed `cursor` of the element under the
 * pointer, ?side=official&platform=win): the plain arrow (`default`) over cells, column/row header middles and the
 * corner; `crosshair` only on the fill handle, resize arrows on header borders, `move` on the selection border.
 * Ours used the Excel-style `cell` cross over cells and headers. */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { GC } from '../lib/main.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

const { Workbook } = GC.Spread.Sheets;
stubCanvas2d();

function pointer(type: string, x: number, y: number): Event {
  const event = new Event(type, {
    bubbles: true,
    cancelable: true,
  }) as Event & {
    clientX: number;
    clientY: number;
    pointerId: number;
    button: number;
    buttons: number;
    pointerType: string;
  };
  event.clientX = x;
  event.clientY = y;
  event.pointerId = 1;
  event.button = 0;
  event.buttons = 0;
  event.pointerType = 'mouse';
  return event;
}

describe('grid cursor', () => {
  it('shows the plain arrow over a cell, not the cell cross', () => {
    document.body.innerHTML = '<div id="sheet"></div>';
    const element = document.getElementById('sheet')!;
    Object.defineProperties(element, {
      clientWidth: { configurable: true, value: 600 },
      clientHeight: { configurable: true, value: 400 },
    });
    const workbook = new Workbook(element);
    const view = workbook._renderer()!;
    view.overlay.getBoundingClientRect = () =>
      ({
        x: 0,
        y: 0,
        left: 0,
        top: 0,
        right: 600,
        bottom: 400,
        width: 600,
        height: 400,
      }) as DOMRect;
    view.overlay.dispatchEvent(pointer('pointermove', 300, 200)); // well inside the cell area, away from the selection at A1
    expect(view.overlay.style.cursor).toBe('default');
  });

  it('the stylesheet default for the grid canvas is the plain arrow', () => {
    const css = readFileSync(
      resolve(process.cwd(), 'styles/gc.spread.sheets.css'),
      'utf8',
    );
    expect(css).toMatch(/\.gc-selection-canvas \{ cursor: default; \}/);
    expect(css).not.toMatch(/cursor:\s*cell/);
  });
});
