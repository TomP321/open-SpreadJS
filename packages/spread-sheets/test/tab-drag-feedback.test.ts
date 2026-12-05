// @vitest-environment jsdom
/* Sheet-tab drag feedback. Observed on the official (Playwright, mouse held down while dragging the "Data" tab,
 * ?side=official&platform=win): once the pointer moves, a down-pointing black triangle 6 px wide and 3 px tall sits
 * 7 px above the tab strip, centred on the insertion edge (left edge of the slot under the pointer, right edge of
 * the last tab past the end), and a light-blue (#DFEAF8) label with the sheet name follows the pointer
 * (15 px left of it, 9 px above it). Both disappear on release. */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

const { Workbook } = GC.Spread.Sheets;
stubCanvas2d();

function host(sheetCount: number) {
  document.body.innerHTML = '<div id="sheet"></div>';
  const element = document.getElementById('sheet')!;
  Object.defineProperties(element, {
    clientWidth: { configurable: true, value: 600 },
    clientHeight: { configurable: true, value: 400 },
  });
  const workbook = new Workbook(element);
  while (workbook.getSheetCount() < sheetCount)
    workbook.addSheet(workbook.getSheetCount());
  for (let i = 0; i < workbook.getSheetCount(); i++)
    workbook.getSheet(i).name('S' + i);
  const view = workbook._renderer()!;
  // jsdom has no layout: the root sits at the origin and the strip starts at y = 370 with 62 px tab slots.
  view.root.getBoundingClientRect = () =>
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
      y: 370,
      left: 0,
      top: 370,
      right: 600,
      bottom: 398,
      width: 600,
      height: 28,
    }) as DOMRect;
  const slots = Array.from({ length: sheetCount }, (_, i) => ({
    x: i * 62,
    width: 62,
    index: i,
  }));
  view.tabHits = slots.map((s) => ({ ...s }));
  view.tabSlotRects = slots;
  return { workbook, view };
}

function pointer(type: string, x: number, buttons: number): Event {
  const event = new Event(type, {
    bubbles: true,
    cancelable: true,
  }) as Event & {
    clientX: number;
    clientY: number;
    pointerId: number;
    button: number;
    buttons: number;
  };
  event.clientX = x;
  event.clientY = 384;
  event.pointerId = 1;
  event.button = 0;
  event.buttons = buttons;
  return event;
}

const marker = () =>
  document.querySelector<HTMLDivElement>('.gc-tab-drag-marker');
const ghost = () =>
  document.querySelector<HTMLDivElement>('.gc-tab-drag-ghost');

describe('sheet-tab drag feedback (drop marker + ghost label)', () => {
  it('shows nothing until the pointer moves past the drag threshold', () => {
    const { view } = host(3);
    view.tabs.dispatchEvent(pointer('pointerdown', 30, 1));
    view.tabs.dispatchEvent(pointer('pointermove', 33, 1));
    expect(marker()).toBeNull();
    expect(ghost()).toBeNull();
  });

  it('marks the insertion edge above the strip and shows the sheet name at the pointer', () => {
    const { view } = host(3);
    view.tabs.dispatchEvent(pointer('pointerdown', 30, 1));
    view.tabs.dispatchEvent(pointer('pointermove', 140, 1)); // inside S2's slot (124..186)
    const m = marker()!,
      g = ghost()!;
    expect(m).not.toBeNull();
    expect(m.style.left).toBe('121px'); // edge 124, centred: 124 - 3
    expect(m.style.top).toBe('363px'); // 7 px above the strip top (370)
    expect(m.style.borderTop).toContain('3px solid');
    expect(g.textContent).toBe('S0');
    expect(g.style.left).toBe('125px'); // pointer 140 - 15
    expect(g.style.top).toBe('375px'); // pointer 384 - 9
    view.tabs.dispatchEvent(pointer('pointermove', 400, 1)); // past the last tab: right edge of S2 (186)
    expect(marker()!.style.left).toBe('183px');
    expect(ghost()!.style.left).toBe('385px');
  });

  it('removes the feedback on release and on cancel, and still reorders', () => {
    const { workbook, view } = host(3);
    view.tabs.dispatchEvent(pointer('pointerdown', 30, 1));
    view.tabs.dispatchEvent(pointer('pointermove', 170, 1));
    view.tabs.dispatchEvent(pointer('pointerup', 170, 0));
    expect(marker()).toBeNull();
    expect(ghost()).toBeNull();
    expect(workbook.getSheet(1).name()).toBe('S0');
    view.tabs.dispatchEvent(pointer('pointerdown', 30, 1));
    view.tabs.dispatchEvent(pointer('pointermove', 170, 1));
    expect(ghost()).not.toBeNull();
    view.tabs.dispatchEvent(pointer('pointercancel', 170, 0));
    expect(marker()).toBeNull();
    expect(ghost()).toBeNull();
  });

  it('shows no feedback when sheet reordering is disabled', () => {
    const { workbook, view } = host(3);
    workbook.options.allowSheetReorder = false;
    view.tabs.dispatchEvent(pointer('pointerdown', 30, 1));
    view.tabs.dispatchEvent(pointer('pointermove', 170, 1));
    expect(marker()).toBeNull();
    expect(ghost()).toBeNull();
  });
});
