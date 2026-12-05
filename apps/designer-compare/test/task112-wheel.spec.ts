/* eslint-disable @typescript-eslint/no-explicit-any */
/* TASK 112 item 4 — the mouse wheel and the touchpad as Windows sends them: `deltaMode 0`
 * (pixels) with `deltaY 100` per notch, Shift+wheel for horizontal, Ctrl+wheel for zoom.
 * Both sides are booted with `?platform=win`; every step compares the visible scroll position
 * (and the zoom) after the same physical events. One test per workflow. */
import { expect, test, type Page } from '@playwright/test';
import { boot } from './helpers';

async function winPage(
  browser: import('@playwright/test').Browser,
  side: 'official' | 'ours',
): Promise<Page> {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  await boot(page, side, '&platform=win');
  // Put the pointer over the grid (the sheet area, below the formula bar) like a user would.
  const box = await page.evaluate(() => {
    const canvas = [...document.querySelectorAll('canvas')]
      .map((n) => n.getBoundingClientRect())
      .sort((a, b) => b.width * b.height - a.width * a.height)[0];
    return { x: canvas.x + canvas.width / 2, y: canvas.y + canvas.height / 2 };
  });
  await page.mouse.move(box.x, box.y);
  await page.waitForTimeout(150);
  return page;
}

interface View {
  top: number;
  left: number;
  zoom: number;
}

/** The grid viewport's first visible row/column and the sheet zoom. */
async function view(page: Page): Promise<View> {
  return page.evaluate(() => {
    const s = (window as any).__designerCompare.spread.getActiveSheet();
    return {
      top: s.getViewportTopRow(1),
      left: s.getViewportLeftColumn(1),
      zoom: s.zoom(),
    };
  });
}

/** Drive the same wheel steps on both pages and require the same scroll position after each one. */
async function wheel(
  official: Page,
  ours: Page,
  label: string,
  steps: { deltaY?: number; deltaX?: number; mod?: 'Shift' | 'Control' }[],
): Promise<void> {
  for (const step of steps) {
    for (const page of [official, ours]) {
      if (step.mod) await page.keyboard.down(step.mod);
      await page.mouse.wheel(step.deltaX ?? 0, step.deltaY ?? 0);
      if (step.mod) await page.keyboard.up(step.mod);
      await page.waitForTimeout(120);
    }
    const a = await view(official);
    const b = await view(ours);
    expect(
      b,
      `${label}: ours must scroll like the trial after ${JSON.stringify(step)}`,
    ).toEqual(a);
  }
}

test.describe('TASK 112 Windows wheel and touchpad (paired)', () => {
  test.setTimeout(150_000);

  test('a Windows notch (deltaMode 0, deltaY 100) scrolls the same rows on both sides', async ({
    browser,
  }) => {
    const official = await winPage(browser, 'official');
    const ours = await winPage(browser, 'ours');
    try {
      const before = await view(official);
      expect(before.top, 'starts at the first row').toBe(0);
      await wheel(official, ours, 'wheel down', [
        { deltaY: 100 },
        { deltaY: 100 },
        { deltaY: 100 },
      ]);
      const after = await view(official);
      // The trial's step is three whole rows per wheel event whatever the delta (TASK 90 C,
      // `.probe/t90/wheel3-r1.json`); re-asserted here for the Windows notch (deltaY 100, mode 0).
      expect(
        after.top,
        'three notches of 100 px scroll 9 rows on the trial',
      ).toBe(9);
      await wheel(official, ours, 'wheel up', [
        { deltaY: -100 },
        { deltaY: -100 },
      ]);
      expect(
        (await view(official)).top,
        'wheel up goes back by the same step',
      ).toBe(3);
    } finally {
      await official.close();
      await ours.close();
    }
  });

  test('other Windows deltas and deltaMode stay on the same whole-row step', async ({
    browser,
  }) => {
    const official = await winPage(browser, 'official');
    const ours = await winPage(browser, 'ours');
    try {
      // A coarse Windows wheel (deltaY 120), a fine one (deltaY 50) and a touchpad burst
      // (many small deltas): the trial answers whole items per event, so the position after each
      // event must match on both sides.
      await wheel(official, ours, 'various deltas', [
        { deltaY: 120 },
        { deltaY: 120 },
        { deltaY: 50 },
        { deltaY: 4 },
        { deltaY: 4 },
        { deltaY: 4 },
        { deltaY: 300 },
        { deltaY: -100 },
      ]);
      const after = await view(official);
      expect(
        after.top,
        'the trial stepped by whole rows (and never lost an event)',
      ).toBeGreaterThan(0);
      expect(
        after.top % 3,
        'every wheel event moved a multiple of its step',
      ).toBe(0);
    } finally {
      await official.close();
      await ours.close();
    }
  });

  test('Shift+wheel scrolls sideways by the same columns', async ({
    browser,
  }) => {
    const official = await winPage(browser, 'official');
    const ours = await winPage(browser, 'ours');
    try {
      const before = await view(official);
      await wheel(official, ours, 'shift+wheel', [
        { deltaY: 100, mod: 'Shift' },
        { deltaY: 100, mod: 'Shift' },
      ]);
      const after = await view(official);
      expect(
        after.left,
        'the trial scrolls columns with Shift+wheel',
      ).toBeGreaterThan(before.left);
      expect(after.top, 'Shift+wheel does not move rows').toBe(before.top);
      // A horizontal wheel (trackpad two-finger sideways) must do the same.
      await wheel(official, ours, 'deltaX', [
        { deltaX: 100 },
        { deltaX: -100 },
      ]);
    } finally {
      await official.close();
      await ours.close();
    }
  });

  test('Ctrl+wheel zooms by the same steps at the same rate', async ({
    browser,
  }) => {
    const official = await winPage(browser, 'official');
    const ours = await winPage(browser, 'ours');
    try {
      expect((await view(official)).zoom, 'starts at 100 %').toBe(1);
      await wheel(official, ours, 'ctrl+wheel in', [
        { deltaY: -100, mod: 'Control' },
        { deltaY: -100, mod: 'Control' },
      ]);
      const up = await view(official);
      expect(up.zoom, 'the trial zooms in with Ctrl+wheel up').toBeGreaterThan(
        1,
      );
      expect(
        up.zoom,
        'its step is 0.15 per event (TASK 90 round 4)',
      ).toBeCloseTo(1.3, 5);
      await wheel(official, ours, 'ctrl+wheel out', [
        { deltaY: 100, mod: 'Control' },
        { deltaY: 100, mod: 'Control' },
        { deltaY: 100, mod: 'Control' },
      ]);
      expect((await view(official)).zoom, 'and back out again').toBeLessThan(1);
      // Zooming must not change the row step: at 150 % the wheel still moves whole rows.
      await official.evaluate(() =>
        (window as any).__designerCompare.spread.getActiveSheet().zoom(1.5),
      );
      await ours.evaluate(() =>
        (window as any).__designerCompare.spread.getActiveSheet().zoom(1.5),
      );
      await wheel(official, ours, 'wheel at 150 %', [
        { deltaY: 100 },
        { deltaY: 100 },
      ]);
      expect((await view(official)).top % 3, 'whole rows at 150 % too').toBe(0);
    } finally {
      await official.close();
      await ours.close();
    }
  });
});
