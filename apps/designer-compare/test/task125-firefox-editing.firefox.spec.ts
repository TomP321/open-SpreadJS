/* eslint-disable @typescript-eslint/no-explicit-any */
/* TASK 125 item 2 — typing and editing in Firefox (Windows harness): plain typing, F2, Enter,
 * Esc, composed (dead-key/IME) text, the AltGr-shaped keys, and the number-coercion rules the
 * trial applies on edit commit.
 *
 * FIX (this task): the trial turns typed text into a number only when the group separators group
 * correctly — `12,5`, `12,34`, `1,2345`, `12,345,6` stay TEXT (measured black-box in Chromium AND
 * Firefox, `.probe/t125-p12.log`); ours used to drop the commas and store 125/1234/12345/123456.
 * The it-IT culture applies the same rule to its `.` group separator while `12,5` remains the
 * decimal comma (= 12.5) there. The unit mirror is
 * `packages/spread-sheets/test/task125-number-grouping.test.ts`. */
import { expect, test, type Page } from '@playwright/test';
import { boot } from './helpers';

async function winPage(
  browser: import('@playwright/test').Browser,
  side: 'official' | 'ours',
  query = '&platform=win',
): Promise<Page> {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 800 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  await boot(page, side, query);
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

async function typeIn(
  page: Page,
  row: number,
  col: number,
  text: string,
): Promise<void> {
  const p = await cellXY(page, row, col);
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(120);
  await page.keyboard.type(text);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(180);
}
const value = (page: Page, row: number, col: number) =>
  page.evaluate(
    ({ row, col }) => {
      const v = (window as any).__designerCompare.spread
        .getActiveSheet()
        .getValue(row, col);
      return {
        v: v instanceof Date ? 'DATE' : v,
        t: v instanceof Date ? 'date' : typeof v,
      };
    },
    { row, col },
  );

test.describe('TASK 125 Firefox typing and editing (paired)', () => {
  test('typing, F2, Enter and Esc behave the same as the trial', async ({
    browser,
  }) => {
    test.slow();
    const official = await winPage(browser, 'official');
    const ours = await winPage(browser, 'ours');
    try {
      await typeIn(official, 8, 1, 'hello');
      await typeIn(ours, 8, 1, 'hello');
      expect(await value(ours, 8, 1)).toEqual(await value(official, 8, 1));
      // F2: re-enter edit with the old content, append, Enter commits
      for (const page of [official, ours]) {
        const p = await cellXY(page, 8, 1);
        await page.mouse.click(p.x, p.y);
        await page.keyboard.press('F2');
        await page.waitForTimeout(150);
        await page.keyboard.type('!');
        await page.keyboard.press('Enter');
        await page.waitForTimeout(180);
      }
      expect(
        await value(ours, 8, 1),
        'F2 + type + Enter appends identically',
      ).toEqual(await value(official, 8, 1));
      expect((await value(official, 8, 1)).v, 'the appended text landed').toBe(
        'hello!',
      );
      // Esc cancels the edit and keeps the old value
      for (const page of [official, ours]) {
        const p = await cellXY(page, 8, 1);
        await page.mouse.click(p.x, p.y);
        await page.keyboard.press('F2');
        await page.waitForTimeout(150);
        await page.keyboard.type('XXX');
        await page.keyboard.press('Escape');
        await page.waitForTimeout(180);
      }
      expect(await value(ours, 8, 1), 'Esc keeps the old text').toEqual(
        await value(official, 8, 1),
      );
      // the editor must not leak focus to the page: the sheet keeps the active cell
      expect(
        await page_active(official),
        'trial active cell survives Esc',
      ).toEqual(await page_active(ours));
      // IME / dead-key composition: Playwright delivers composed text (é, ü from the dead-key
      // pipeline, 中 from an IME) through the same input path Firefox gives a real user.
      await page_insert(official, 9, 1, 'éü中文');
      await page_insert(ours, 9, 1, 'éü中文');
      expect(await value(ours, 9, 1), 'composed text commits the same').toEqual(
        await value(official, 9, 1),
      );
      // AltGr-shaped keystrokes (Ctrl+Alt on Windows): the character must still reach the editor.
      await page_altgr(official, 10, 1);
      await page_altgr(ours, 10, 1);
      expect(
        await value(ours, 10, 1),
        'the AltGr character reaches the editor the same way',
      ).toEqual(await value(official, 10, 1));
    } finally {
      await official.context().close();
      await ours.context().close();
    }
  });

  test('number coercion on edit commit matches the trial (grouping rule — TASK 125 fix)', async ({
    browser,
  }) => {
    test.slow();
    const official = await winPage(browser, 'official');
    const ours = await winPage(browser, 'ours');
    const inputs = [
      '1,234',
      '12,34',
      '1,2345',
      '1,234.5',
      '12,345,6',
      '12,5',
      '1,234,567',
      '.1,234',
    ];
    try {
      for (let i = 0; i < inputs.length; i++) {
        await typeIn(official, 12 + i, 2, inputs[i]);
        await typeIn(ours, 12 + i, 2, inputs[i]);
      }
      for (let i = 0; i < inputs.length; i++) {
        const a = await value(official, 12 + i, 2);
        const b = await value(ours, 12 + i, 2);
        expect(
          b,
          `ours stores "${inputs[i]}" exactly like the trial (${JSON.stringify(a)})`,
        ).toEqual(a);
      }
      // anchor: the trial keeps the ragged groups as TEXT (this is what the fix makes ours do)
      expect(
        (await value(official, 12 + 5, 2)).t,
        'the trial keeps "12,5" as text',
      ).toBe('string');
    } finally {
      await official.context().close();
      await ours.context().close();
    }
  });

  test('the decimal comma works under it-IT in Firefox like the trial', async ({
    browser,
  }) => {
    test.slow();
    const official = await winPage(
      browser,
      'official',
      '&platform=win&lang=it',
    );
    const ours = await winPage(browser, 'ours', '&platform=win&lang=it');
    const inputs = ['12,5', '1.234,56', '1.2345,6', '12.34'];
    try {
      for (let i = 0; i < inputs.length; i++) {
        await typeIn(official, 12 + i, 2, inputs[i]);
        await typeIn(ours, 12 + i, 2, inputs[i]);
      }
      for (let i = 0; i < inputs.length; i++) {
        const a = await value(official, 12 + i, 2);
        const b = await value(ours, 12 + i, 2);
        expect(
          b,
          `ours stores the Italian "${inputs[i]}" like the trial (${JSON.stringify(a)})`,
        ).toEqual(a);
      }
      const comma = await value(official, 12, 2);
      expect(comma, 'the decimal comma gives 12.5 on both').toMatchObject({
        v: 12.5,
        t: 'number',
      });
    } finally {
      await official.context().close();
      await ours.context().close();
    }
  });
});

async function page_active(page: Page): Promise<number[]> {
  return page.evaluate(() => {
    const s = (window as any).__designerCompare.spread.getActiveSheet();
    return [s.getActiveRowIndex(), s.getActiveColumnIndex()];
  });
}
async function page_insert(
  page: Page,
  row: number,
  col: number,
  text: string,
): Promise<void> {
  const p = await cellXY(page, row, col);
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(120);
  await page.keyboard.insertText(text); // composed text (dead keys / IME) arrives through this path
  await page.keyboard.press('Enter');
  await page.waitForTimeout(180);
}
async function page_altgr(page: Page, row: number, col: number): Promise<void> {
  const p = await cellXY(page, row, col);
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(120);
  // Windows AltGr reports as Control+Alt; on the German layout AltGr+q yields '@'.
  await page.keyboard.down('Control');
  await page.keyboard.down('Alt');
  await page.keyboard.press('q');
  await page.keyboard.up('Alt');
  await page.keyboard.up('Control');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(180);
}
