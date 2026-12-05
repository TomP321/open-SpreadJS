/* TASK 125 item 1 — Firefox (Windows harness `?platform=win`) loads the Designer on BOTH sides:
 * no console errors / page errors, and the ribbon, formula bar, sheet tab strip and status bar
 * render with the same structure as the trial. Chromium was the only engine checked until now. */
import { expect, test, type Page } from '@playwright/test';
import { boot } from './helpers';

async function winPage(
  browser: import('@playwright/test').Browser,
  side: 'official' | 'ours',
): Promise<Page> {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 800 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  await boot(page, side, '&platform=win'); // boot() already throws on any pageerror
  return page;
}

const chrome = (page: Page) =>
  page.evaluate(() => {
    const vis = (el: Element | undefined | null) => {
      const b = el?.getBoundingClientRect();
      return !!b && b.width > 10 && b.height > 5;
    };
    const tabs = [
      ...new Set(
        [...document.querySelectorAll('.gc-designer-ribbon-tab-nav-text')].map(
          (n) => (n.textContent ?? '').trim(),
        ),
      ),
    ].map((t) => /^(.+?)\1$/.exec(t)?.[1] ?? t);
    const formula = [...document.querySelectorAll('[class*="formula"]')].find(
      vis,
    );
    const status = [...document.querySelectorAll('[class*="status"]')].find(
      vis,
    );
    const canvas = [...document.querySelectorAll('canvas')]
      .map((n) => n.getBoundingClientRect())
      .sort((a, b) => b.width * b.height - a.width * a.height)[0];
    return {
      tabs,
      ribbonButtons: document.querySelectorAll('[data-command]').length,
      formula: Boolean(formula),
      status: Boolean(status),
      gridCanvas: { w: Math.round(canvas.width), h: Math.round(canvas.height) },
    };
  });

test.describe('TASK 125 Firefox boot (both sides)', () => {
  test('the Designer renders without page errors and with the same chrome as the trial', async ({
    browser,
  }) => {
    test.slow();
    const official = await winPage(browser, 'official');
    const ours = await winPage(browser, 'ours');
    try {
      const a = await chrome(official);
      const b = await chrome(ours);
      // (ours may carry fewer custom tabs than the trial, e.g. its "SpreadJS Designer License" tab)
      const core = [
        'Home',
        'Insert',
        'Page Layout',
        'Formulas',
        'Data',
        'Review',
        'View',
        'Settings',
      ];
      expect(a.tabs, 'the trial renders the core tabs').toEqual(
        expect.arrayContaining(core),
      );
      expect(b.tabs, 'ours renders the same core tabs').toEqual(core);
      expect(a.formula, 'trial formula bar').toBe(true);
      expect(b.formula, 'our formula bar').toBe(true);
      expect(a.status, 'trial status bar').toBe(true);
      expect(b.status, 'our status bar').toBe(true);
      // the sheet-tab strip is CANVAS-drawn on both products (no DOM text) — compare the pixels:
      // if the tabs failed to render on either side, this crop diverges wildly.
      const strip = { x: 0, y: 726, width: 400, height: 30 };
      const aStrip = await official.screenshot({ clip: strip });
      const bStrip = await ours.screenshot({ clip: strip });
      const { PNG } = await import('pngjs');
      const pixelmatch = (await import('pixelmatch')).default;
      const pa = PNG.sync.read(aStrip),
        pb = PNG.sync.read(bStrip);
      const out = new PNG({
        width: Math.min(pa.width, pb.width),
        height: Math.min(pa.height, pb.height),
      });
      const bad = pixelmatch(
        pa.data,
        pb.data,
        out.data,
        out.width,
        out.height,
        { threshold: 0.2 },
      );
      const pct = (100 * bad) / (out.width * out.height);
      expect(
        pct,
        `both sheet-tab strips render identically in Firefox (${pct.toFixed(1)}% pixels differ)`,
      ).toBeLessThan(5);
      expect(
        b.ribbonButtons,
        'ours keeps the ribbon buttons',
      ).toBeGreaterThanOrEqual(35);
      expect(
        b.gridCanvas,
        "the sheet canvas is the same size as the trial's",
      ).toEqual(a.gridCanvas);
    } finally {
      await official.context().close();
      await ours.context().close();
    }
  });
});
