// @vitest-environment jsdom
/**
 * TASK 112 (Windows display scaling): at a fractional devicePixelRatio (125/150/175 %) the
 * cell gridlines must land on whole DEVICE pixels, and each device pixel must be owned by
 * exactly one cell so the neighbour's background fill can never wash over the line pixel.
 * The paired Playwright gate is `apps/designer-compare/test/task112-dpr.spec.ts` (canvas
 * readback at dpr 1.25/1.5/1.75 × zoom 0.75/1/1.5); this unit mirrors the fill geometry.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import type { WorkbookRenderer } from '../lib/rendering.ts';
import type { Worksheet } from '../lib/model.ts';
import { paint } from '../lib/rendering-draw.ts';

const { Workbook } = GC.Spread.Sheets;

let log: { name: string; args: unknown[] }[] = [];
function makeRecorder(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const stored: Record<string, unknown> = { canvas };
  const handler: ProxyHandler<object> = {
    get: (_t, key: string) => {
      if (key in stored) return stored[key];
      if (key === 'canvas') return canvas;
      if (key === 'measureText')
        return (t: unknown) => ({
          width: String(t).length * 7,
          actualBoundingBoxAscent: 8,
          actualBoundingBoxDescent: 2,
        });
      if (key === 'createLinearGradient' || key === 'createRadialGradient')
        return () => ({
          addColorStop: (stop: number, color: string) =>
            log.push({ name: 'gradientStop', args: [stop, color] }),
        });
      if (key === 'getTransform')
        return () => ({
          a: window.devicePixelRatio,
          d: window.devicePixelRatio,
        });
      if (key === 'drawImage') return () => undefined;
      return (...args: unknown[]) => {
        log.push({ name: key, args });
      };
    },
    set: (_t, key: string, value) => {
      stored[key] = value;
      log.push({ name: 'set:' + key, args: [value] });
      return true;
    },
  };
  return new Proxy({}, handler) as unknown as CanvasRenderingContext2D;
}
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value(this: HTMLCanvasElement) {
    return makeRecorder(this);
  },
  configurable: true,
});
(globalThis as Record<string, unknown>).CanvasRenderingContext2D ??= class {};

function view(
  dpr: number,
  width = 820,
  height = 340,
): { renderer: WorkbookRenderer; sheet: Worksheet } {
  Object.defineProperty(window, 'devicePixelRatio', {
    value: dpr,
    configurable: true,
  });
  const host = document.createElement('div');
  const wb = new Workbook(host);
  const renderer = wb.getActiveSheet()._view()!;
  Object.defineProperty(renderer.root, 'clientWidth', {
    value: width,
    configurable: true,
  });
  Object.defineProperty(renderer.root, 'clientHeight', {
    value: height,
    configurable: true,
  });
  renderer.layout();
  return { renderer, sheet: wb.getActiveSheet() };
}

/** fillRect calls that ran with the gridline colour set, tracked through the recorded calls. */
function gridlineFills(): { x: number; y: number; w: number; h: number }[] {
  const out: { x: number; y: number; w: number; h: number }[] = [];
  let style = '';
  for (const entry of log) {
    if (entry.name === 'set:fillStyle') style = String(entry.args[0]);
    else if (
      entry.name === 'fillRect' &&
      (style === '#d4d4d4' || style === 'rgb(212, 212, 212)')
    )
      out.push({
        x: Number(entry.args[0]),
        y: Number(entry.args[1]),
        w: Number(entry.args[2]),
        h: Number(entry.args[3]),
      });
  }
  return out;
}

const onDeviceGrid = (v: number, dpr: number) =>
  Math.abs(v * dpr - Math.round(v * dpr)) < 1e-6;

describe('TASK 112 gridline device snapping', () => {
  it('at fractional dpr every gridline is exactly one device pixel, placed on the device grid', () => {
    const dpr = 1.5;
    const { renderer, sheet } = view(dpr);
    sheet.zoom(0.75); // column/row boundaries become .5-CSS fractions at this dpr
    renderer.layout();
    log = [];
    renderer.fullDirty = true;
    paint(renderer);
    const fills = gridlineFills();
    expect(fills.length).toBeGreaterThan(20);
    for (const f of fills) {
      if (f.w <= 1) {
        // vertical line
        expect(onDeviceGrid(f.x, dpr), `x=${f.x}`).toBe(true);
        expect(Math.abs(f.w * dpr - 1)).toBeLessThan(1e-9);
      } else {
        // horizontal line
        expect(onDeviceGrid(f.y, dpr), `y=${f.y}`).toBe(true);
        expect(Math.abs(f.h * dpr - 1)).toBeLessThan(1e-9);
      }
    }
  });

  it('at fractional dpr each device pixel belongs to one cell: background rects are device-quantized', () => {
    const dpr = 1.75;
    const { renderer, sheet } = view(dpr);
    sheet.zoom(0.75);
    sheet.getCell(1, 1).backColor('#ffff00');
    renderer.layout();
    log = [];
    renderer.fullDirty = true;
    paint(renderer);
    const backgrounds: number[][] = [];
    let style = '';
    for (const entry of log) {
      if (entry.name === 'set:fillStyle') style = String(entry.args[0]);
      else if (entry.name === 'fillRect' && style === 'white')
        backgrounds.push(entry.args.map(Number));
    }
    expect(backgrounds.length).toBeGreaterThan(10);
    for (const [x, y, w, h] of backgrounds) {
      if (x === 0 && y === 0) continue; // the sheet-wide paper fill may end anywhere
      if (y < 15 || x < 30) continue; // header cells keep their own 1px-over-line fills
      if (w < 10 || h < 10) continue; // indicator glyphs are not cell backgrounds
      expect(onDeviceGrid(x, dpr), `x=${x} y=${y} w=${w} h=${h}`).toBe(true);
      expect(onDeviceGrid(y, dpr), `y=${y}`).toBe(true);
      expect(onDeviceGrid(x + w, dpr), `x+w=${x + w}`).toBe(true);
      expect(onDeviceGrid(y + h, dpr), `y+h=${y + h}`).toBe(true);
    }
    // A backColor cell deliberately grows its fill 1 CSS px over the neighbour's gridline pixel —
    // that is how hiding a gridline works; the covered line must then not be repainted (no fill).
  });

  it('at dpr 1 the legacy whole-CSS-px gridline formula is unchanged', () => {
    const { renderer } = view(1);
    log = [];
    renderer.fullDirty = true;
    paint(renderer);
    const fills = gridlineFills();
    expect(fills.length).toBeGreaterThan(20);
    for (const f of fills) {
      if (f.w <= 1) {
        expect(Number.isInteger(f.x)).toBe(true);
        expect(f.w).toBe(1);
      } else {
        expect(Number.isInteger(f.y)).toBe(true);
        expect(f.h).toBe(1);
      }
    }
  });

  it('border thickness follows the trial: constant device pixels, independent of zoom', () => {
    const dpr = 1.5;
    const { renderer, sheet } = view(dpr);
    sheet
      .getRange(1, 1, 3, 3)
      .setBorder(
        new GC.Spread.Sheets.LineBorder(
          '#4472c4',
          GC.Spread.Sheets.LineStyle.medium,
        ),
        { inside: true },
      );
    const verticalThickness = () => {
      renderer.layout();
      log = [];
      renderer.fullDirty = true;
      paint(renderer);
      let style = '';
      const thicknesses: number[] = [];
      for (const entry of log) {
        if (entry.name === 'set:fillStyle') style = String(entry.args[0]);
        else if (
          entry.name === 'fillRect' &&
          (style === '#4472c4' ||
            (style.includes('68') && style.includes('196')))
        ) {
          const [, , w, h] = entry.args.map(Number);
          if (w < h) thicknesses.push(Math.round(w * dpr)); // vertical border: whole device pixels
        }
      }
      return thicknesses;
    };
    sheet.zoom(1);
    const atZoom1 = verticalThickness();
    sheet.zoom(3);
    const atZoom3 = verticalThickness();
    expect(atZoom1.length).toBeGreaterThan(0);
    expect(atZoom3.length).toBeGreaterThan(0);
    expect(atZoom1).toEqual(atZoom3); // the trial keeps the same device width at zoom 1 and 3
    expect(new Set(atZoom1).size).toBe(1);
    expect(atZoom1[0]).toBe(Math.round(2 * dpr)); // medium = 2 CSS base -> 3 device px at dpr 1.5
  });
});
