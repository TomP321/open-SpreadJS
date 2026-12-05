/* eslint-disable @typescript-eslint/no-explicit-any */
/* TASK 142 — Firefox parity fix, battery key `ui-excel-paste` (TASK 136 clipboard battery).
 * Pasting an Excel-made HTML table that has NO <style> block: the trial takes the cell font from
 * the ENGINE default. Measured on the official (Firefox dump `.probe/t142/t136-official.firefox.json`
 * vs `.probe/t142/t136-official.chromium.json`): Chromium stores 16 px 'Times New Roman', Firefox
 * stores 16 px serif (generic name, unquoted). We hard-coded the Chromium answer; the family is now
 * probed from the engine (packages/spread-sheets/src/features/paste-excel.ts). This spec pins the
 * Firefox side of that per-engine behaviour on the real page. The Chromium side of the same probe is
 * covered by packages/spread-sheets/test/task136-clipboard.test.ts (ui-excel-paste) and by
 * .probe/t142/run-t136.mjs.
 * The Firefox instance is launched BY THE SPEC (same prefs as the `firefox` project): headless
 * Firefox clipboard routing is per-instance state, and a shared worker browser that already ran
 * the other specs sometimes swallows the OS-clipboard paste — an isolated launch makes the pin
 * deterministic. */
import { expect, test, firefox } from '@playwright/test';

const EXCEL = {
  text: 'p1\tp2\r\np3\tp4\r\n',
  html: '<html xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office"><head></head><body><table border="0" cellpadding="0"> <tr><td class=xl65>pp1</td><td class=xl66 x:str>pp2</td></tr> <tr><td class=xl65>pp3</td><td class=xl66>pp4</td></tr></table></body></html>',
};

test('Firefox: pasting Excel HTML without a style block stores the engine default font (ui-excel-paste)', async ({
  browserName,
  baseURL,
}) => {
  test.skip(
    browserName !== 'firefox',
    'Firefox-side pin of the per-engine fallback',
  );
  test.slow();
  const browser = await firefox.launch({
    firefoxUserPrefs: {
      'dom.events.asyncClipboard.dataTransfer': true,
      'dom.events.asyncClipboard.clipboardItem': true,
      'dom.events.asyncClipboard.readText': true,
      'dom.events.testing.asyncClipboard': true,
    },
  });
  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 800 },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`${baseURL}/?side=ours&embed=1&platform=win`, {
      waitUntil: 'networkidle',
    });
    await page.waitForFunction(
      () => (window as any).__designerCompare?.ready === true,
      null,
      { timeout: 60_000 },
    );
    await page.waitForTimeout(400);
    const spot = await page.evaluate(() => {
      const c = [...document.querySelectorAll('canvas')]
        .map((n) => n.getBoundingClientRect())
        .sort((a, b) => b.width * b.height - a.width * b.height)[0];
      const rc = (window as any).__designerCompare.spread
        .getActiveSheet()
        .getCellRect(10, 2);
      return { x: c.x + rc.x + rc.width / 2, y: c.y + rc.y + rc.height / 2 };
    });
    await page.mouse.click(spot.x, spot.y); // real click: the grid must own the focus before any chord
    await page.waitForTimeout(150);
    await page.evaluate(async (fixture) => {
      const item = new ClipboardItem({
        'text/plain': new Blob([fixture.text], { type: 'text/plain' }),
        'text/html': new Blob([fixture.html], { type: 'text/html' }),
      });
      await navigator.clipboard.write([item]);
    }, EXCEL);
    await expect
      .poll(
        async () =>
          page.evaluate(async () => {
            const items = await navigator.clipboard.read();
            for (const i of items)
              if ([...i.types].includes('text/html')) return 'html';
            return 'none';
          }),
        { timeout: 10_000 },
      )
      .toBe('html');
    await page.keyboard.press('Control+v');
    await page.waitForTimeout(600);
    const snap = await page.evaluate(() => {
      const s = (window as any).__designerCompare.spread.getActiveSheet();
      const st = s.getStyle(10, 2);
      return {
        v: s.getValue(10, 2),
        v2: s.getValue(11, 3),
        font: st?.font,
        fontSize: st?.fontSize,
        family: st?.fontFamily,
      };
    });
    expect(errors, 'page errors: ' + errors.join(' | ')).toEqual([]);
    expect(String(snap.v)).toBe('pp1');
    expect(String(snap.v2)).toBe('pp4');
    // Firefox answers the generic family for `font: initial` — the official stores exactly this (see header).
    expect(snap.family).toBe('serif');
    expect(String(snap.font)).toContain('16px serif');
    expect(snap.fontSize).toBe('16px');
    await context.close();
  } finally {
    await browser.close();
  }
});
