// @vitest-environment jsdom
/* TASK 110 (MacBook workflows, part 5): sheet-tab strip hit map and navigation semantics.
 * Measured on the trial (12 sheets, bottom strip, canvas width 629 = 50% tabStripRatio of the
 * row, .probe/t110 session): hit segments (x = strip-canvas-relative px):
 *  blank 2..17, navButton 'prevArrow' 18..44, 'nextArrow' 46..72, sheetTab {allSheets,-1} 74..85,
 *  navButton 'prevButton' 86..112 (only while startSheetIndex > 0), sheet tabs from ~116,
 *  navButton 'nextButton' 546..572 (only while the tabs overflow), sheetTab {newSheet,-1} 574..600,
 *  {resize:true} 602..626 (the strip/scrollbar splitter), {blank:true} everywhere else.
 * Clicks: every cluster button moves startSheetIndex by one sheet, clamped (0 .. count-1);
 * a tab overflowing the clip is only hit-testable up to the clip edge.
 * The positions below are strip-width relative (jsdom lays the same formulas out at its own width). */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

const { Workbook } = GC.Spread.Sheets;
stubCanvas2d();

function host(sheetCount: number) {
  document.body.innerHTML = '<div id="sheet"></div>';
  const element = document.getElementById('sheet')!;
  Object.defineProperties(element, {
    clientWidth: { configurable: true, value: 1258 },
    clientHeight: { configurable: true, value: 720 },
  });
  const workbook = new Workbook(element);
  while (workbook.getSheetCount() < sheetCount)
    workbook.addSheet(workbook.getSheetCount());
  workbook.options.allSheetsListVisible = 1;
  const view = workbook._renderer()!;
  // jsdom lays nothing out: give the renderer root its size, lay out once, paint once.
  Object.defineProperties(view.root, {
    clientWidth: { configurable: true, value: 1258 },
    clientHeight: { configurable: true, value: 720 },
  });
  view.layout();
  view.computeSlots();
  view.paint();
  const W = Number.parseFloat(view.tabs.style.width);
  const stripY = 720 - 28;
  // jsdom reports zero rects; place the strip canvas where the layout put it.
  view.tabs.getBoundingClientRect = () =>
    ({
      x: 0,
      y: stripY,
      left: 0,
      top: stripY,
      right: W,
      bottom: stripY + 28,
      width: W,
      height: 28,
    }) as DOMRect;
  const repaint = () => {
    view.layout();
    view.paint();
  };
  type StripHit = {
    navButton?: string;
    sheetTab?: { sheetName: string; sheetIndex: number };
    resize?: boolean;
    blank?: boolean;
  };
  const fmt = (x: number): string => {
    const info = workbook.hitTest(x, stripY + 14).tabStripHitInfo as
      StripHit | undefined;
    if (!info) return 'none';
    if (info.navButton) return 'nav:' + info.navButton;
    if (info.sheetTab)
      return 'tab:' + info.sheetTab.sheetName + '@' + info.sheetTab.sheetIndex;
    if (info.resize) return 'resize';
    if (info.blank) return 'blank';
    return JSON.stringify(info);
  };
  return { workbook, view, W, fmt, repaint };
}

/** jsdom has no PointerEvent, so build the same shape our handlers read. */
function pointer(type: string, x: number, y: number, buttons: number): Event {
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
  event.clientY = y;
  event.pointerId = 1;
  event.button = 0;
  event.buttons = buttons;
  return event;
}

describe('TASK 110: tab-strip hit map (trial-measured)', () => {
  it('start=0 with 12 overflowing sheets: arrows, allSheets list, nextButton, newSheet, resize', () => {
    const { workbook, W, fmt } = host(12);
    workbook.startSheetIndex(0);
    expect(fmt(30)).toBe('nav:prevArrow');
    expect(fmt(58)).toBe('nav:nextArrow');
    expect(fmt(78)).toBe('tab:allSheets@-1');
    expect(fmt(100)).toBe('blank'); // no prevButton while startSheetIndex = 0
    expect(fmt(116)).toMatch(/^tab:Sheet1@0$/);
    expect(fmt(W - 70)).toBe('nav:nextButton');
    expect(fmt(W - 43)).toBe('tab:newSheet@-1');
    expect(fmt(W - 13)).toBe('resize');
    // Trial naming: 'prevArrow'/'nextArrow' (not 'prev'/'next'); list/'+' report virtual sheetTabs.
    const hitPrev = workbook.hitTest(30, 706).tabStripHitInfo as {
      navButton?: string;
    };
    const hitPlus = workbook.hitTest(W - 43, 706).tabStripHitInfo as {
      sheetTab?: { sheetName: string; sheetIndex: number };
    };
    expect(hitPrev.navButton).toBe('prevArrow');
    expect(hitPlus.sheetTab).toEqual({ sheetName: 'newSheet', sheetIndex: -1 });
  });

  it('start>0 adds the left prevButton between the list button and the tabs', () => {
    const { workbook, fmt, repaint } = host(12);
    workbook.startSheetIndex(2);
    repaint();
    expect(fmt(98)).toBe('nav:prevButton');
    expect(fmt(110)).toBe('nav:prevButton');
    expect(fmt(113)).toBe('blank');
    expect(fmt(116)).toBe('tab:Sheet3@2');
  });

  it('strip blanks report {blank:true}; the strip end reports {resize:true}', () => {
    const { workbook, W, fmt } = host(1);
    expect(fmt(300)).toBe('blank');
    expect(fmt(W - 13)).toBe('resize');
    expect(workbook.hitTest(300, 706).tabStripHitInfo).toMatchObject({
      blank: true,
    });
  });

  it('a tab overflowing the clip is not hit-testable past the clip edge', () => {
    const { workbook, view, W, fmt, repaint } = host(12);
    workbook.startSheetIndex(0);
    repaint();
    for (const hit of view.tabHits.filter(
      (h: { index: number }) => h.index >= 0,
    ))
      expect(hit.x + hit.width).toBeLessThanOrEqual(W - 84 + 1);
    // The right-cluster zone belongs to the buttons, never to a hidden tab.
    expect(fmt(W - 60)).toBe('nav:nextButton');
    expect(fmt(W - 43)).toBe('tab:newSheet@-1');
  });
});

describe('TASK 110: tab-strip navigation clicks (trial semantics)', () => {
  const click = (view: { tabs: HTMLCanvasElement }, x: number) => {
    view.tabs.dispatchEvent(pointer('pointerdown', x, 706, 1));
    view.tabs.dispatchEvent(pointer('pointerup', x, 706, 0));
  };

  it('nextArrow advances startSheetIndex one sheet at a time and prevArrow steps back', () => {
    const { workbook, view, W } = host(12);
    workbook.startSheetIndex(0);
    click(view, 58);
    expect(workbook.startSheetIndex()).toBe(1);
    click(view, 58);
    expect(workbook.startSheetIndex()).toBe(2);
    click(view, 30);
    expect(workbook.startSheetIndex()).toBe(1);
    click(view, W - 70);
    expect(workbook.startSheetIndex()).toBe(2); // right-cluster nextButton
  });

  it('arrows clamp: never below 0 and never past the last sheet', () => {
    const { workbook, view } = host(3);
    workbook.startSheetIndex(0);
    click(view, 30);
    expect(workbook.startSheetIndex()).toBe(0); // prevArrow at the start
    for (let i = 0; i < 5; i++) click(view, 58);
    expect(workbook.startSheetIndex()).toBeLessThan(workbook.getSheetCount());
  });

  it('the newSheet (+) button appends a sheet and activates it', () => {
    const { workbook, view, repaint } = host(2);
    workbook.startSheetIndex(0);
    repaint();
    const plus = view.tabHits.find((h: { index: number }) => h.index === -1)!;
    const before = workbook.getSheetCount();
    click(view, plus.x + plus.width / 2);
    expect(workbook.getSheetCount()).toBe(before + 1);
    expect(workbook.getActiveSheetIndex()).toBe(before);
  });
});

describe('TASK 110: the tab-strip/scrollbar splitter', () => {
  it('dragging the splitter changes options.tabStripRatio and the strip length', () => {
    const { workbook, view, W } = host(3);
    const splitter = view.root.querySelector<HTMLElement>(
      '.gc-hscrollbar-splitter',
    )!;
    expect(splitter).toBeTruthy();
    const before = W;
    splitter.dispatchEvent(pointer('pointerdown', before, 706, 1));
    splitter.dispatchEvent(pointer('pointermove', before - 150, 706, 1));
    splitter.dispatchEvent(pointer('pointerup', before - 150, 706, 0));
    view.layout();
    const ratio = Number(workbook.options.tabStripRatio);
    expect(ratio).toBeLessThan(0.5);
    expect(Number.parseFloat(view.tabs.style.width)).toBeLessThan(before);
  });
});
