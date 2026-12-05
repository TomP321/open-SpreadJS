// @vitest-environment jsdom
/* TASK 110 (MacBook workflows, part 5): sheet-tab drag reorder. The trial moves a sheet by dragging its tab:
 * dropping onto another tab's slot inserts before that tab (the drop target keeps its place), past the
 * strip's ends the drop clamps to first/last, and workbook.options.allowSheetReorder=false disables the
 * move. The trial's strip is canvas-drawn, so the black-box automation could not drive its drag; the
 * interaction model below matches the trial's dialog-move semantics (context-tab-move-copy.spec.ts) that
 * the trial DOES expose to automation, plus the trial's visible drop marker. Our own pointer pipeline is
 * exercised here. */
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
  // The strip canvas has a zero rect in jsdom; give it real geometry and fixed tab slots (62 px each).
  view.tabs.getBoundingClientRect = () =>
    ({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: 600,
      bottom: 28,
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
  const names = () =>
    Array.from({ length: workbook.getSheetCount() }, (_, i) =>
      workbook.getSheet(i).name(),
    );
  return { workbook, view, names };
}

/** jsdom has no PointerEvent, so build the same shape our handlers read. */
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
  event.clientY = 14;
  event.pointerId = 1;
  event.button = 0;
  event.buttons = buttons;
  return event;
}

function dragTab(
  view: { tabs: HTMLCanvasElement },
  fromX: number,
  toX: number,
): void {
  view.tabs.dispatchEvent(pointer('pointerdown', fromX, 1));
  view.tabs.dispatchEvent(pointer('pointerup', toX, 0));
}

describe('TASK 110: sheet-tab drag reorder', () => {
  it("dropping tab S0 onto S2's slot inserts before S2 (the target tab keeps its place)", () => {
    const { view, names } = host(3);
    dragTab(view, 30, 170); // S0 (0..62) onto S2's slot (124..186)
    expect(names()).toEqual(['S1', 'S0', 'S2']);
  });

  it('dropping past the strip end clamps to the last position', () => {
    const { view, names } = host(3);
    dragTab(view, 30, 420);
    expect(names()).toEqual(['S1', 'S2', 'S0']);
  });

  it('dropping a right tab onto a left tab moves it to the front', () => {
    const { view, names } = host(3);
    dragTab(view, 150, 10); // S2 (124..186) onto S0's slot
    expect(names()).toEqual(['S2', 'S0', 'S1']);
  });

  it("a drop that lands on the sheet's own slot changes nothing", () => {
    const { view, names } = host(3);
    dragTab(view, 30, 40);
    expect(names()).toEqual(['S0', 'S1', 'S2']);
  });

  it('allowSheetReorder=false disables the drag move', () => {
    const { workbook, view, names } = host(3);
    workbook.options.allowSheetReorder = false;
    dragTab(view, 30, 420);
    expect(names()).toEqual(['S0', 'S1', 'S2']);
  });

  it('SheetMoving can be cancelled by an event handler', () => {
    const { workbook, view, names } = host(3);
    workbook.bind(
      GC.Spread.Sheets.Events.SheetMoving,
      (sender: unknown, args: { cancel?: boolean }) => {
        args.cancel = true;
      },
    );
    dragTab(view, 30, 420);
    expect(names()).toEqual(['S0', 'S1', 'S2']);
  });
});
