// @vitest-environment jsdom
/* TASK 133 — mouse feedback parity on Windows, measured on the official trial
 * (Playwright, `?side=official&platform=win`, computed `cursor` at each probe point and
 * screenshots taken WITH the button held; evidence in .probe/t133/):
 *  - the fill-handle `crosshair` box spans −3..+1 px around the selection's bottom-right
 *    corner on each axis (at +2/+2 the trial shows the plain arrow);
 *  - the `move` band around the selection border stops at the fill handle (the 2×2 diagonal
 *    tip beyond the corner stays the arrow);
 *  - dragging a row/column boundary paints dotted guide lines at BOTH edges of the resized
 *    row/column (state `resizeGuide`, drawn by the renderer);
 *  - hovering a sheet tab bolds the label of a non-active tab (nothing changes over the
 *    active tab);
 *  - a cell button keeps the plain arrow (`default`) while hovered (the trial shows no hand);
 *  - the tab-strip/scrollbar splitter grip is a ~32 px `col-resize` zone centred on the dots. */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { GC } from '../lib/main.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

const { Workbook } = GC.Spread.Sheets;
stubCanvas2d();

function pointer(type: string, x: number, y: number, buttons = 0): Event {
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
  event.buttons = buttons;
  event.pointerType = 'mouse';
  return event;
}

function host(): {
  workbook: InstanceType<typeof Workbook>;
  view: NonNullable<ReturnType<InstanceType<typeof Workbook>['_renderer']>>;
} {
  document.body.innerHTML = '<div id="sheet"></div>';
  const element = document.getElementById('sheet')!;
  Object.defineProperties(element, {
    clientWidth: { configurable: true, value: 600 },
    clientHeight: { configurable: true, value: 400 },
  });
  const workbook = new Workbook(element);
  const view = workbook._renderer()!;
  Object.defineProperties(view.root, {
    clientWidth: { configurable: true, value: 600 },
    clientHeight: { configurable: true, value: 400 },
  });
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
  view.tabs.getBoundingClientRect = () =>
    ({
      x: 0,
      y: 372,
      left: 0,
      top: 372,
      right: 600,
      bottom: 400,
      width: 600,
      height: 28,
    }) as DOMRect;
  const proto = Element.prototype as unknown as Record<string, unknown>;
  proto.setPointerCapture ??= () => {};
  proto.releasePointerCapture ??= () => {};
  proto.hasPointerCapture ??= () => false;
  view.layout();
  view.computeSlots();
  return { workbook, view };
}

describe('TASK 133 fill-handle cursor box', () => {
  it('is crosshair only within −3..+1 px of the corner and never at the diagonal tip', () => {
    const { view } = host();
    const rect = view.rangeRect(view.sheet!.getSelections().at(-1)!);
    const cx = rect.x + rect.width,
      cy = rect.y + rect.height;
    const at = (dx: number, dy: number) => {
      view.overlay.dispatchEvent(pointer('pointermove', cx + dx, cy + dy));
      return view.overlay.style.cursor;
    };
    expect(at(0, 0)).toBe('crosshair');
    expect(at(1, 1)).toBe('crosshair');
    expect(at(-3, -3)).toBe('crosshair');
    expect(at(2, 2)).toBe('default'); // trial: plain arrow past the handle, ours used to show crosshair (±5)
    expect(at(2, -2)).toBe('move'); // beside the right border, inside the selection height
    expect(at(-2, 2)).toBe('move'); // beside the bottom border
    expect(at(4, 4)).toBe('default');
  });
});

describe('TASK 133 row/column resize guide', () => {
  it('tracks both edges of the column while its boundary is dragged and clears on release', () => {
    const { view } = host();
    view.layout();
    const col = view.cols.find((c) => c.index === 1)!;
    expect(col).toBeTruthy();
    const edge = col.position + col.size; // the boundary between column 1 and 2
    view.overlay.dispatchEvent(
      pointer('pointerdown', edge, view.headerHeight / 2, 1),
    );
    view.overlay.dispatchEvent(
      pointer('pointermove', edge + 40, view.headerHeight / 2, 1),
    );
    expect(view.resizeGuide).toEqual({
      row: false,
      start: col.position,
      at: edge + 40,
    });
    view.overlay.dispatchEvent(
      pointer('pointerup', edge + 40, view.headerHeight / 2),
    );
    expect(view.resizeGuide).toBeUndefined();
  });
});

describe('TASK 133 sheet-tab hover', () => {
  it('marks a hovered non-active tab (the renderer paints it bold) and clears on leave', () => {
    const { workbook, view } = host();
    workbook.addSheet(1, new GC.Spread.Sheets.Worksheet('S1'));
    workbook.setActiveSheetIndex(0);
    view.tabHits = [
      { x: 0, width: 62, index: 0 },
      { x: 62, width: 62, index: 1 },
    ];
    view.tabs.dispatchEvent(pointer('pointermove', 90, 386));
    expect(view.hoverTab).toBe(1);
    view.tabs.dispatchEvent(pointer('pointermove', 20, 386)); // over the ACTIVE tab: no hover state (already bold)
    expect(view.hoverTab).toBeUndefined();
    view.tabs.dispatchEvent(pointer('pointermove', 90, 386));
    view.tabs.dispatchEvent(pointer('pointerleave', 90, 386));
    expect(view.hoverTab).toBeUndefined();
  });
});

describe('TASK 133 cell-button hover', () => {
  it('keeps the plain arrow over a hovered cell button (the trial shows no hand)', () => {
    const { view } = host();
    const s = view.sheet!;
    // Put a cell button on the active cell A1 so view.hoverButton is set on hover.
    (
      s as unknown as {
        getRange(
          r: number,
          c: number,
          rc?: number,
          cc?: number,
        ): { cellButtons(v: unknown[]): void };
      }
    )
      .getRange(0, 0, 1, 1)
      .cellButtons([{ caption: 'Go', command: () => undefined }]);
    view.layout();
    const rect = view.cellRect(0, 0);
    view.overlay.dispatchEvent(
      pointer(
        'pointermove',
        rect.x + rect.width - 10,
        rect.y + rect.height / 2,
      ),
    );
    expect(view.hoverButton).toBeDefined();
    expect(view.overlay.style.cursor).toBe('default'); // trial-measured: arrow, not pointer
  });

  it('fills the hovered button with the trial grey #d3d3d3', async () => {
    const { drawButton } = await import('../lib/features/cell-extras.ts');
    const fills: string[] = [];
    const ctx = new Proxy({} as Record<string | symbol, unknown>, {
      set(target, key, value) {
        target[key] = value;
        if (key === 'fillStyle') fills.push(String(value));
        return true;
      },
      get(target, key) {
        return key in target ? target[key] : () => undefined;
      },
    }) as unknown as CanvasRenderingContext2D;
    drawButton(
      ctx,
      { button: { caption: 'Go' }, x: 0, y: 0, width: 20, height: 18 } as never,
      '12px Calibri',
      1,
      true,
    );
    expect(fills).toContain('#d3d3d3');
  });
});

describe('TASK 133 stylesheet cursors', () => {
  const css = readFileSync(
    resolve(process.cwd(), 'styles/gc.spread.sheets.css'),
    'utf8',
  );

  it('the tab-strip/scrollbar splitter grip is a 32 px col-resize zone (measured 29 px on the trial)', () => {
    expect(css).toMatch(
      /\.gc-hscrollbar-splitter \{ position: absolute; width: 32px; cursor: col-resize; \}/,
    );
  });

  it('floating-object handles use the two-way edge cursors and a 13 px hit box', () => {
    expect(css).toMatch(
      /\.sheetsmith-floating-handle \{ display: none; position: absolute; width: 13px; height: 13px; margin: -6\.5px;/,
    );
    expect(css).toMatch(
      /\.handle-n \{ left: 50%; top: 0; cursor: ns-resize; \}/,
    );
    expect(css).toMatch(
      /\.handle-s \{ left: 50%; top: 100%; cursor: ns-resize; \}/,
    );
    expect(css).toMatch(
      /\.handle-w \{ left: 0; top: 50%; cursor: ew-resize; \}/,
    );
    expect(css).toMatch(
      /\.handle-e \{ left: 100%; top: 50%; cursor: ew-resize; \}/,
    );
    expect(css).not.toMatch(/cursor: n-resize/);
    expect(css).not.toMatch(/cursor: w-resize/);
  });

  it('a selected floating object shows the move cursor; the rotate handle is crosshair at top −20 px', () => {
    expect(css).toMatch(
      /\.sheetsmith-floating-object\.selected \{ cursor: move; \}|\.sheetsmith-floating-object\.selected, \.sheetsmith-host \.sheetsmith-floating-object\.selected \.sheetsmith-floating-content \{ cursor: move; \}/,
    );
    expect(css).toMatch(
      /\.sheetsmith-shape-rotate \{ position: absolute; left: calc\(50% - 2px\); top: -20px;[^}]*cursor: crosshair/,
    );
    expect(css).not.toMatch(
      /\.sheetsmith-shape-rotate[^{]*\{[^}]*cursor: grab/,
    );
  });
});
