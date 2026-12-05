// @vitest-environment jsdom
/*
 * TASK 160 — the Page Layout ▸ Margins gallery is painted like the trial (`.probe/t160`
 * re-probe, apps/designer-compare `?side=official`, real mouse + canvas readback geometry):
 * one 260x255 canvas spread-template row holding three 85 px cards — no DOM captions —
 * plus the DOM separator and the "Custom Margins..." row.
 * Trial-measured card law (light palette; dark in brackets): page frame x 19..56, y rel
 * 13..68 (#666666, white interior); margin rules #81BEFC at round(inches x 11.43) px inside
 * the frame — Normal 0.7" -> x 27/48, Wide 1" -> 30/45, Narrow 0.25" -> 22/53; top Normal
 * y 22, Wide 24; canvas separators #d1d1d1 [#666666] at y 84 and 169; the ACTIVE preset gets
 * the selection box x 9..65, y 12..68, #ebebeb [#383838] + #969696 border; hover paints the
 * full-card band #f5f5f5 [#3d3d3d]; name text x 75, value columns x 75/125/171/221 at 15 px
 * pitch. Canvas background #ffffff [#292929].
 */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { DesignerContext } from '../lib/store.ts';
import {
  MarginsMenu,
  marginCardGeometry,
  MARGIN_CANVAS_H,
  MARGIN_CANVAS_W,
  MARGIN_CARD_H,
} from '../lib/ribbon/menus.tsx';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

type PaintOp = { fn: string; args: unknown[]; fillStyle: string; font: string };
type TextOp = {
  fn: string;
  text: string;
  x: number;
  y: number;
  fillStyle: string;
  font: string;
};

function recordingCanvas(log: PaintOp[], texts: TextOp[]): void {
  (globalThis as Record<string, unknown>).CanvasRenderingContext2D = class {};
  HTMLCanvasElement.prototype.getContext = function (
    this: HTMLCanvasElement,
    id?: string,
  ) {
    if (id !== '2d') return null;
    const state: Record<string, unknown> = {
      fillStyle: '',
      font: '',
      textBaseline: '',
    };
    return new Proxy(state, {
      get: (t, prop) => {
        if (typeof prop === 'symbol') return undefined;
        const held = t[String(prop)];
        if (held !== undefined) return held;
        if (prop === 'measureText')
          return (text: unknown) => ({ width: String(text).length * 6 });
        return (...args: unknown[]) => {
          if (prop === 'fillText')
            texts.push({
              fn: 'fillText',
              text: String(args[0]),
              x: Number(args[1]),
              y: Number(args[2]),
              fillStyle: String(t.fillStyle),
              font: String(t.font),
            });
          else
            log.push({
              fn: String(prop),
              args,
              fillStyle: String(t.fillStyle),
              font: String(t.font),
            });
          return undefined;
        };
      },
      set: (t, prop, value) => {
        t[String(prop)] = value;
        return true;
      },
    }) as unknown as CanvasRenderingContext2D;
  } as HTMLCanvasElement['getContext'];
}

function makeDesigner(workbook: GC.Spread.Sheets.Workbook, calls: unknown[][]) {
  let version = 0;
  return {
    getWorkbook: () => workbook,
    getActiveSheet: () => workbook.getActiveSheet(),
    subscribe: () => (): void => undefined,
    getVersion: () => version,
    invalidate: () => {
      version += 1;
    },
    executeCommand: (name: string, commandName: string, ...args: unknown[]) => {
      calls.push([name, commandName, ...args]);
    },
    openMenu: { command: 'margins' } as unknown,
    resources: {},
  };
}

describe('Margins gallery is a canvas-painted spread template (trial)', () => {
  let workbook: GC.Spread.Sheets.Workbook;
  let designer: ReturnType<typeof makeDesigner>;
  let host: HTMLElement;
  let root: ReturnType<typeof createRoot>;
  let log: PaintOp[];
  let texts: TextOp[];
  let calls: unknown[][];

  beforeEach(() => {
    log = [];
    texts = [];
    calls = [];
    recordingCanvas(log, texts);
    workbook = new GC.Spread.Sheets.Workbook();
    workbook.setSheetCount(1);
    designer = makeDesigner(workbook, calls);
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    act(() =>
      root.render(
        React.createElement(
          DesignerContext.Provider,
          { value: designer as never },
          React.createElement(MarginsMenu),
        ),
      ),
    );
  });

  afterEach(() => {
    act(() => root.unmount());
    host.remove();
    workbook.destroy?.();
  });

  const canvas = (): HTMLElement => {
    const el = host.querySelector<HTMLElement>(
      'canvas.gc-designer-margins-canvas',
    );
    if (!el) throw new Error('margins canvas missing');
    return el;
  };
  const rects = (fill: string): PaintOp[] =>
    log.filter((op) => op.fn === 'fillRect' && op.fillStyle === fill);

  it('DOM: one 260x255 canvas in the trial spread-template TABLE/TR scaffold; no preset captions in the DOM', () => {
    const container = host.querySelector(
      '.gc-designer-component-spread-template-container',
    );
    expect(container, 'trial scaffold class').toBeTruthy();
    const cell = container!.querySelector(
      'table tr td canvas',
    ) as HTMLElement | null;
    expect(
      cell,
      'canvas lives inside table>tr>td like the trial template',
    ).toBe(canvas());
    expect(canvas().getAttribute('data-w')).toBe(String(MARGIN_CANVAS_W));
    expect(canvas().getAttribute('data-h')).toBe(String(MARGIN_CANVAS_H));
    expect(MARGIN_CARD_H * 3).toBe(MARGIN_CANVAS_H);
    const text = (host.textContent || '').replace(/\s+/g, ' ');
    for (const preset of ['Normal', 'Wide', 'Narrow'])
      expect(
        text.includes(preset),
        `gallery DOM must NOT carry the ${preset} caption (trial paints it)`,
      ).toBe(false);
    expect(
      text.includes('Custom Margins...'),
      'Custom Margins row stays DOM',
    ).toBe(true);
    expect(host.querySelector('[role="separator"]')).toBeTruthy();
  });

  it('trial card law: rules at round(inches x 11.43) inside the 19..56 x 13..68 frame (measured offsets)', () => {
    // Trial canvas scan: Normal rules at x 27/48 (0.7"), Wide at 30/45 (1"), y 24 (1");
    // Narrow 0.25" -> x 22/53, top 13+3=16.
    const normal = marginCardGeometry({
      top: 75,
      bottom: 75,
      left: 70,
      right: 70,
      header: 30,
      footer: 30,
    });
    expect([normal.left, normal.right, normal.top, normal.bottom]).toEqual([
      27, 48, 22, 59,
    ]);
    const wide = marginCardGeometry({
      top: 100,
      bottom: 100,
      left: 100,
      right: 100,
      header: 50,
      footer: 50,
    });
    expect([wide.left, wide.right, wide.top, wide.bottom]).toEqual([
      30, 45, 24, 57,
    ]);
    const narrow = marginCardGeometry({
      top: 75,
      bottom: 75,
      left: 25,
      right: 25,
      header: 30,
      footer: 30,
    });
    expect([narrow.left, narrow.right, narrow.top, narrow.bottom]).toEqual([
      22, 53, 22, 59,
    ]);
    expect([normal.x0, normal.x1, normal.y0, normal.y1]).toEqual([
      19, 56, 13, 68,
    ]);
  });

  it('paints three cards: white bg, #666666 frames, #81BEFC rules, #d1d1d1 separators at y84/169', () => {
    const bg = rects('#ffffff').filter(
      (op) => op.args[2] === MARGIN_CANVAS_W && op.args[3] === MARGIN_CANVAS_H,
    );
    expect(bg.length, 'canvas background fill').toBeGreaterThanOrEqual(1);
    // page frames: 3 cards x (fill + 4 edge rects)
    expect(
      rects('#666666').filter((op) => op.args[2] === 38 || op.args[3] === 56)
        .length,
      'frame edge rects',
    ).toBeGreaterThanOrEqual(12);
    const rules = rects('#81befc');
    expect(rules.length, '4 rules per card').toBe(12);
    for (const x of [27, 48, 30, 45, 22, 53])
      expect(
        rules.some((op) => op.args[0] === x),
        `vertical rule x${x}`,
      ).toBe(true);
    const seps = rects('#d1d1d1').filter(
      (op) => op.args[2] === MARGIN_CANVAS_W && op.args[3] === 1,
    );
    expect(
      seps.map((op) => op.args[1]),
      'separator rows',
    ).toEqual([84, 169]);
    // text: 3 names + 3x4 value cells, ink #242424
    const ink = texts.filter((op) => op.fillStyle === '#242424');
    for (const [name, baseline] of [
      ['Normal', 14],
      ['Wide', 99],
      ['Narrow', 184],
    ] as const) {
      const cardTop = { Normal: 0, Wide: 85, Narrow: 170 }[name];
      void baseline;
      const at = ink.some(
        (op) =>
          op.text === name &&
          op.x === 75 &&
          op.y === cardTop + 14 &&
          /600 11px/.test(op.font),
      );
      expect(at, `name ${name} at x75`).toBe(true);
    }
    expect(
      ink.some((op) => op.text === 'Top:' && op.x === 75 && op.y === 32),
    ).toBe(true);
    expect(
      ink.some((op) => op.text === 'Bottom:' && op.x === 171 && op.y === 32),
    ).toBe(true);
    expect(
      ink.some((op) => op.text === '0.75"' && op.x === 125 && op.y === 32),
    ).toBe(true);
    expect(
      ink.some((op) => op.text === 'Footer:' && op.x === 171 && op.y === 62),
    ).toBe(true);
    expect(
      ink.some((op) => op.text === '1"' && op.x === 125 && op.y === 117),
    ).toBe(true);
    expect(
      ink.some((op) => op.text === '0.25"' && op.x === 221 && op.y === 217),
    ).toBe(true);
  });

  it('the active preset carries the trial selection box (x9..65, y12..68, #ebebeb + #969696); default Normal', () => {
    const sel = rects('#ebebeb').filter(
      (op) => op.args[2] === 57 && op.args[3] === 57,
    );
    expect(sel.length, 'one selection fill').toBe(1);
    expect(
      sel[0].args.slice(0, 2),
      'selection sits on the Normal card',
    ).toEqual([9, 12]);
    expect(rects('#969696').length, 'selection border: 4 edge rects').toBe(4);
  });

  it('hover paints the full-card #f5f5f5 band like the trial canvas', () => {
    log.length = 0;
    texts.length = 0;
    act(() => {
      canvas().dispatchEvent(
        new MouseEvent('mousemove', { bubbles: true, clientY: 130 }),
      );
    });
    const band = rects('#f5f5f5').find(
      (op) =>
        op.args[0] === 0 &&
        op.args[1] === 85 &&
        op.args[2] === MARGIN_CANVAS_W &&
        op.args[3] === MARGIN_CARD_H,
    );
    expect(
      band,
      'hover band across the Wide card (y 130 -> card 1)',
    ).toBeTruthy();
  });

  it('a click inside a card applies that preset (row hit-test) and closes the menu', () => {
    act(() => {
      canvas().dispatchEvent(
        new MouseEvent('click', { bubbles: true, clientY: 130 }),
      );
    });
    expect(
      calls.some((call) => call[0] === 'marginSelector' && call[2] === 'Wide'),
      'Wide applied',
    ).toBe(true);
    expect(designer.openMenu).toBeNull();
  });

  it('custom margins: the trial 4th "Custom Margins" card (star page, 340 px canvas, active, inert click)', () => {
    workbook
      .getActiveSheet()
      .printInfo()
      .margin({ left: 123 } as never);
    act(() => root.unmount());
    host.remove();
    host = document.createElement('div');
    document.body.appendChild(host);
    log.length = 0;
    texts.length = 0;
    calls.length = 0;
    root = createRoot(host);
    act(() =>
      root.render(
        React.createElement(
          DesignerContext.Provider,
          { value: designer as never },
          React.createElement(MarginsMenu),
        ),
      ),
    );
    const canvasEl = canvas();
    expect(
      canvasEl.getAttribute('data-h'),
      '260x340 with the custom card',
    ).toBe('340');
    expect(
      texts.some(
        (op) =>
          op.text === 'Custom Margins' &&
          op.x === 75 &&
          op.y === 269 &&
          /600 11px/.test(op.font),
      ),
      'custom name row',
    ).toBe(true);
    expect(
      texts.some((op) => op.text === '1.23"' && op.x === 125 && op.y === 302),
      'custom Left value',
    ).toBe(true);
    const seps = rects('#d1d1d1')
      .filter((op) => op.args[2] === MARGIN_CANVAS_W && op.args[3] === 1)
      .map((op) => op.args[1]);
    expect(seps, 'separators at every card boundary').toEqual([84, 169, 254]);
    const sel = rects('#ebebeb').filter(
      (op) => op.args[2] === 57 && op.args[3] === 57,
    );
    expect(sel.length, 'one selection box').toBe(1);
    expect(
      sel[0].args.slice(0, 2),
      'selection sits on the custom card',
    ).toEqual([9, 267]);
    expect(
      log.some((op) => op.fn === 'stroke' && op.args.length === 0),
      'star outline is stroked',
    ).toBe(true);
    // click the custom card row: menu closes, NO preset applied (trial measured: unchanged margins, no dialog)
    act(() => {
      canvasEl.dispatchEvent(
        new MouseEvent('click', { bubbles: true, clientY: 300 }),
      );
    });
    expect(
      calls.filter((call) => call[0] === 'marginSelector').length,
      'inert like the trial',
    ).toBe(0);
    expect(designer.openMenu).toBeNull();
  });

  it('dark palette: #292929 canvas, #383838 selection, #666666 separators (trial dark scan)', () => {
    act(() => root.unmount());
    host.remove();
    host = document.createElement('div');
    host.dataset.theme = 'dark';
    document.body.appendChild(host);
    log.length = 0;
    texts.length = 0;
    root = createRoot(host);
    act(() =>
      root.render(
        React.createElement(
          DesignerContext.Provider,
          { value: designer as never },
          React.createElement(MarginsMenu),
        ),
      ),
    );
    expect(
      rects('#292929').some((op) => op.args[2] === MARGIN_CANVAS_W),
      'dark bg',
    ).toBe(true);
    expect(
      rects('#383838').some((op) => op.args[2] === 57),
      'dark selection fill',
    ).toBe(true);
    expect(
      rects('#666666')
        .filter((op) => op.args[2] === MARGIN_CANVAS_W && op.args[3] === 1)
        .map((op) => op.args[1]),
    ).toEqual([84, 169]);
    expect(
      texts.some((op) => op.fillStyle === '#ffffff' && op.text === 'Normal'),
      'dark text white',
    ).toBe(true);
  });
});
