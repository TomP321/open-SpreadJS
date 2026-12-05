/* eslint-disable @typescript-eslint/no-explicit-any */
/* TASK 125 item 2 — mouse-wheel scrolling in Firefox (the trial scrolls differently there than in
 * Chromium, and Firefox also delivers DOM_DELTA_LINE deltas to real users).
 *
 * FIX (this task): the trial keys its wheel pipeline off the UA string. In Firefox with its real
 * UA a DIFFERENT formula runs — all of it measured on trusted wheel events in `.probe/t125-p4.log`,
 * `t125-p5.log`, `t125-p6.log`:
 *   - rows = deltaY/10, columns = deltaX/10, Shift+wheel maps deltaY onto the columns,
 *     zoom-independent (10 rows per 100-px notch at zoom 1, 1.5 and 0.5);
 *   - Ctrl+wheel steps the zoom by -deltaY*0.005 (0.5 per Windows notch), clamped at 0.25.
 * In a Gecko engine whose UA claims Chrome (the `?platform=win` harness) the trial's Chrome-only
 * pipeline never fires: 9 trusted notches scroll 0 rows and Ctrl+wheel leaves zoom at 1 — ours now
 * does the same. The Chromium path (3 rows per notch, TASK 90/112/119) is untouched; its gates are
 * the existing task112-wheel spec. Unit mirror: packages/spread-sheets/test/task125-firefox-wheel.test.ts. */
import { expect, test, type Page } from '@playwright/test';
import { boot } from './helpers';

async function ffPage(
  browser: import('@playwright/test').Browser,
  side: 'official' | 'ours',
  query: string,
): Promise<Page> {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 800 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  await boot(page, side, query);
  const g = await page.evaluate(() => {
    const c = [...document.querySelectorAll('canvas')]
      .map((n) => n.getBoundingClientRect())
      .sort((a, b) => b.width * b.height - a.width * a.height)[0];
    return { x: c.x + c.width / 2, y: c.y + c.height / 2 };
  });
  await page.mouse.move(g.x, g.y);
  await page.waitForTimeout(150);
  return page;
}

const view = (page: Page) =>
  page.evaluate(() => {
    const s = (window as any).__designerCompare.spread.getActiveSheet();
    return {
      top: s.getViewportTopRow(1),
      left: s.getViewportLeftColumn(1),
      zoom: +s.zoom().toFixed(3),
    };
  });

test.describe('TASK 125 Firefox wheel (paired, real Firefox UA)', () => {
  test('one 100-px notch scrolls 10 rows on both sides — rows = deltaY/10, not 3-per-event', async ({
    browser,
  }) => {
    test.slow();
    const official = await ffPage(browser, 'official', '');
    const ours = await ffPage(browser, 'ours', '');
    try {
      const before = await view(official);
      expect(before.top, 'starts at the first row').toBe(0);
      for (const page of [official, ours]) await page.mouse.wheel(0, 100);
      await official.waitForTimeout(350);
      await ours.waitForTimeout(350);
      const a = await view(official);
      const b = await view(ours);
      expect(
        a.top,
        'the trial scrolls deltaY/10 in Firefox (not the Chrome 3-row step)',
      ).toBe(10);
      expect(b, 'ours matches notch for notch').toEqual(a);
      // horizontal and Shift+wheel follow the same /10 rule
      for (const page of [official, ours]) await page.mouse.wheel(100, 0);
      await official.waitForTimeout(350);
      await ours.waitForTimeout(350);
      expect(
        (await view(ours)).left,
        'deltaX scrolls columns like the trial',
      ).toBe((await view(official)).left);
      expect((await view(official)).left, 'trial deltaX/10 = 10 columns').toBe(
        10,
      );
      await official.keyboard.down('Shift');
      await official.mouse.wheel(0, 100);
      await official.keyboard.up('Shift');
      await ours.keyboard.down('Shift');
      await ours.mouse.wheel(0, 100);
      await ours.keyboard.up('Shift');
      await official.waitForTimeout(350);
      await ours.waitForTimeout(350);
      expect(
        (await view(ours)).left,
        'Shift+wheel moves sideways like the trial (clamped at the last column)',
      ).toBe((await view(official)).left);
    } finally {
      await official.context().close();
      await ours.context().close();
    }
  });

  test('Ctrl+wheel steps the zoom by 0.5 per notch in Firefox on both sides', async ({
    browser,
  }) => {
    test.slow();
    const official = await ffPage(browser, 'official', '');
    const ours = await ffPage(browser, 'ours', '');
    try {
      for (const page of [official, ours]) {
        await page.keyboard.down('Control');
        await page.mouse.wheel(0, -100);
        await page.waitForTimeout(250);
        await page.mouse.wheel(0, -100);
        await page.waitForTimeout(250);
        await page.keyboard.up('Control');
      }
      const a = await view(official);
      const b = await view(ours);
      expect(
        a.zoom,
        'trial: 1 -> 1.5 -> 2 in Firefox (the Chrome step is 0.15)',
      ).toBe(2);
      expect(b.zoom, 'ours matches the Firefox zoom step').toBe(a.zoom);
      expect(b.top, 'Ctrl+wheel does not scroll (either side)').toBe(a.top);
    } finally {
      await official.context().close();
      await ours.context().close();
    }
  });

  test('a Gecko engine claiming a Chrome UA scrolls nothing — ours exactly like the trial', async ({
    browser,
  }) => {
    test.slow();
    const official = await ffPage(browser, 'official', '&platform=win');
    const ours = await ffPage(browser, 'ours', '&platform=win');
    try {
      for (const page of [official, ours]) {
        for (let i = 0; i < 3; i++) {
          await page.mouse.wheel(0, 100);
          await page.waitForTimeout(200);
        }
        await page.keyboard.down('Control');
        await page.mouse.wheel(0, -100);
        await page.waitForTimeout(200);
        await page.keyboard.up('Control');
      }
      const a = await view(official);
      const b = await view(ours);
      expect(
        a,
        'the trial ignores wheel events its Chrome pipeline cannot service in Gecko',
      ).toMatchObject({ top: 0, zoom: 1 });
      expect(
        b,
        'ours ignores them the same way instead of applying the Chrome formula',
      ).toEqual(a);
    } finally {
      await official.context().close();
      await ours.context().close();
    }
  });
});
