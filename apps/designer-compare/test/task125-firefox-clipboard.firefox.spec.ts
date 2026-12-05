/* eslint-disable @typescript-eslint/no-explicit-any */
/* TASK 125 item 2 — the system clipboard in Firefox (Windows harness): Ctrl+C writes text/plain
 * AND text/html, Ctrl+X removes and Ctrl+V (re-)writes.
 *
 * FIX (this task): the trial, like Excel, terminates the `text/plain` flavour with a CRLF after
 * the LAST row too (`.probe/t125-p13.log`: single cell "120\r\n", block "a\tb\r\nc\t\r\n", empty
 * cell "\r\n"); ours wrote the TSV without it. The unit mirror is
 * `packages/spread-sheets/test/task106-clipboard.test.ts`.
 * Firefox cannot be granted clipboard permissions through Playwright, so the `firefox` project
 * launches with the engine prefs `dom.events.asyncClipboard.*` + `dom.events.testing.asyncClipboard`
 * (see playwright.config.ts) that let the spec read the real clipboard back. */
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
  await boot(page, side, '&platform=win');
  return page;
}

async function cellXY(
  page: Page,
  row: number,
  col: number,
): Promise<{ x: number; y: number }> {
  return page.evaluate(
    ({ row, col }) => {
      const s = (window as any).__designerCompare.spread.getActiveSheet();
      const rc = s.getCellRect(row, col);
      const c = [...document.querySelectorAll('canvas')]
        .map((n) => n.getBoundingClientRect())
        .sort((a, b) => b.width * b.height - a.width * a.height)[0];
      return { x: c.x + rc.x + rc.width / 2, y: c.y + rc.y + rc.height / 2 };
    },
    { row, col },
  );
}

const readClipboard = (page: Page) =>
  page.evaluate(async () => {
    const items = await navigator.clipboard.read();
    const out: Record<string, string> = {};
    for (const item of items)
      for (const type of item.types)
        out[type] = await (await item.getType(type)).text();
    return out;
  });

test.describe('TASK 125 Firefox clipboard (paired)', () => {
  test('Ctrl+C fills text/plain (CRLF-terminated like the trial) and text/html; Ctrl+V pastes it', async ({
    browser,
  }) => {
    test.slow();
    const official = await winPage(browser, 'official');
    const ours = await winPage(browser, 'ours');
    try {
      for (const page of [official, ours]) {
        await page.evaluate(() => {
          const s = (window as any).__designerCompare.spread.getActiveSheet();
          s.setValue(20, 2, 'clip-src');
          s.setValue(21, 2, 42);
          s.setSelection(20, 2, 2, 1);
        });
        await page.waitForTimeout(150);
      }
      // One shared system clipboard: copy + read must alternate per side, not per phase.
      // Single cell first, then the Shift-extended 2-row block (the click alone selects one cell —
      // exactly what `?side=official` does too, `.probe/t125-p26.log`).
      let a: Record<string, string>;
      let a2: Record<string, string>;
      {
        const p = await cellXY(official, 20, 2);
        const q = await cellXY(official, 21, 2);
        await official.mouse.click(p.x, p.y);
        await official.waitForTimeout(120);
        await official.keyboard.press('Control+c');
        await official.waitForTimeout(400);
        a = await readClipboard(official);
        await official.keyboard.down('Shift');
        await official.mouse.click(q.x, q.y);
        await official.keyboard.up('Shift');
        await official.waitForTimeout(150);
        await official.keyboard.press('Control+c');
        await official.waitForTimeout(400);
        a2 = await readClipboard(official);
      }
      let b: Record<string, string>;
      let b2: Record<string, string>;
      {
        const p = await cellXY(ours, 20, 2);
        const q = await cellXY(ours, 21, 2);
        await ours.mouse.click(p.x, p.y);
        await ours.waitForTimeout(120);
        await ours.keyboard.press('Control+c');
        await ours.waitForTimeout(400);
        b = await readClipboard(ours);
        await ours.keyboard.down('Shift');
        await ours.mouse.click(q.x, q.y);
        await ours.keyboard.up('Shift');
        await ours.waitForTimeout(150);
        await ours.keyboard.press('Control+c');
        await ours.waitForTimeout(400);
        b2 = await readClipboard(ours);
      }
      expect(
        a['text/plain'],
        'the trial plain-text flavour is CRLF-terminated',
      ).toBe('clip-src\r\n');
      expect(
        b['text/plain'],
        'ours writes the identical CRLF-terminated payload',
      ).toBe(a['text/plain']);
      expect(
        a2['text/plain'],
        'the trial block payload keeps the final CRLF too',
      ).toBe('clip-src\r\n42\r\n');
      expect(b2['text/plain'], 'ours matches for the 2-row block').toBe(
        a2['text/plain'],
      );
      expect(
        b2['text/plain'].endsWith('\r\n'),
        'fix guard: trailing CRLF (ours used to omit it)',
      ).toBe(true);
      expect(
        b['text/html'],
        'ours also writes a text/html flavour',
      ).toBeTruthy();
      expect(
        a['text/html'],
        'the trial text/html is the gc-sjs-clipboard table',
      ).toContain('gc-sjs-clipboard');
      expect(b['text/html'], 'ours too').toContain('gc-sjs-clipboard');
      // paste the same block two rows down on both sides
      for (const page of [official, ours]) {
        const p = await cellXY(page, 24, 2);
        await page.mouse.click(p.x, p.y);
        await page.waitForTimeout(120);
        await page.keyboard.press('Control+v');
        await page.waitForTimeout(300);
      }
      const read = (page: Page) =>
        page.evaluate(() => {
          const s = (window as any).__designerCompare.spread.getActiveSheet();
          return [24, 25, 26].map((r) => [s.getValue(r, 2), s.getValue(r, 3)]);
        });
      expect(await read(ours), 'ours pastes what the trial pastes').toEqual(
        await read(official),
      );
      expect((await read(official))[0][0], 'the pasted text landed').toBe(
        'clip-src',
      );
    } finally {
      await official.context().close();
      await ours.context().close();
    }
  });

  test('Ctrl+X moves the cells and the clipboard still carries the block', async ({
    browser,
  }) => {
    test.slow();
    const official = await winPage(browser, 'official');
    const ours = await winPage(browser, 'ours');
    try {
      for (const page of [official, ours]) {
        await page.evaluate(() =>
          (window as any).__designerCompare.spread
            .getActiveSheet()
            .setValue(8, 2, 'cutme'),
        );
        await page.waitForTimeout(120);
      }
      const pA = await cellXY(official, 8, 2);
      await official.mouse.click(pA.x, pA.y);
      await official.waitForTimeout(120);
      await official.keyboard.press('Control+x');
      await official.waitForTimeout(300);
      const clipA = await readClipboard(official);
      const pB = await cellXY(ours, 8, 2);
      await ours.mouse.click(pB.x, pB.y);
      await ours.waitForTimeout(120);
      await ours.keyboard.press('Control+x');
      await ours.waitForTimeout(300);
      const clipB = await readClipboard(ours);
      expect(
        clipB['text/plain'],
        'cut writes the same payload as the trial',
      ).toBe(clipA['text/plain']);
      expect(clipA['text/plain']).toBe('cutme\r\n');
      for (const page of [official, ours]) {
        const p = await cellXY(page, 10, 2);
        await page.mouse.click(p.x, p.y);
        await page.waitForTimeout(120);
        await page.keyboard.press('Control+v');
        await page.waitForTimeout(300);
      }
      const read = (page: Page) =>
        page.evaluate(() => {
          const s = (window as any).__designerCompare.spread.getActiveSheet();
          return [s.getValue(8, 2), s.getValue(10, 2)];
        });
      expect(
        await read(ours),
        'ours moves like the trial (source empty, target filled)',
      ).toEqual(await read(official));
      expect(await read(official), 'the trial moved the value').toEqual([
        null,
        'cutme',
      ]);
    } finally {
      await official.context().close();
      await ours.context().close();
    }
  });
});
