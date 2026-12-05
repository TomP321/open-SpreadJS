/* eslint-disable @typescript-eslint/no-explicit-any */
/* TASK 125 items 2 — fill-handle drag, row/column resize and Shift/Ctrl selection in Firefox
 * (Windows harness). All three were re-measured as PAIRED on the real page: the same drags and
 * chords produce the same fills, the same widths/heights and the same selection rectangles on
 * both sides. (An earlier ±1 px row-resize "difference" turned out to be probe geometry: with a
 * boundary computed from the cell rect both sides land on identical values, `.probe/t125-p18.log`.) */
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

const gridRect = (page: Page) =>
  page.evaluate(() => {
    const c = [...document.querySelectorAll('canvas')]
      .map((n) => n.getBoundingClientRect())
      .sort((a, b) => b.width * b.height - a.width * a.height)[0];
    return { x: c.x, y: c.y };
  });

async function cellXY(page: Page, row: number, col: number) {
  const g = await gridRect(page);
  return page.evaluate(
    ({ row, col, g }) => {
      const s = (window as any).__designerCompare.spread.getActiveSheet();
      const rc = s.getCellRect(row, col);
      return {
        x: g.x + rc.x + rc.width / 2,
        y: g.y + rc.y + rc.height / 2,
        right: g.x + rc.x + rc.width,
        bottom: g.y + rc.y + rc.height,
        rx: g.x + rc.x,
        ry: g.y + rc.y,
        w: rc.width,
        h: rc.height,
      };
    },
    { row, col, g },
  );
}

/** Drag the fill handle of the selected cell `down` pixels (the corner is found by cursor, the
 *  same way a user aims for it). */
async function fillDrag(
  page: Page,
  row: number,
  col: number,
  down: number,
): Promise<void> {
  const c = await cellXY(page, row, col);
  await page.mouse.click(c.x, c.y);
  await page.waitForTimeout(200);
  let corner: [number, number] | null = null;
  outer: for (let dy = 0; dy <= 5; dy++)
    for (let dx = 0; dx <= 5; dx++) {
      await page.mouse.move(c.right + dx, c.bottom + dy);
      await page.waitForTimeout(70);
      const cross = await page.evaluate(() => {
        for (const el of document.querySelectorAll('canvas,div')) {
          const b = el.getBoundingClientRect();
          if (b.width < 50 || b.height < 50) continue;
          if (getComputedStyle(el).cursor === 'crosshair') return true;
        }
        return false;
      });
      if (cross) {
        corner = [c.right + dx, c.bottom + dy];
        break outer;
      }
    }
  if (!corner) throw new Error('fill handle not found');
  await page.mouse.down();
  await page.mouse.move(corner[0], corner[1] + down, { steps: 5 });
  await page.waitForTimeout(120);
  await page.mouse.up();
  await page.waitForTimeout(300);
}

test.describe('TASK 125 Firefox interactions (paired)', () => {
  test('the fill handle drags the same series on both sides', async ({
    browser,
  }) => {
    test.slow();
    const official = await winPage(browser, 'official');
    const ours = await winPage(browser, 'ours');
    try {
      for (const page of [official, ours]) {
        await page.evaluate(() => {
          const s = (window as any).__designerCompare.spread.getActiveSheet();
          s.setValue(2, 0, 'AAA');
          s.setValue(3, 0, null);
          s.setValue(4, 0, null);
          s.setValue(5, 0, null);
        });
        await page.waitForTimeout(200);
      }
      await fillDrag(official, 2, 0, 40);
      await fillDrag(ours, 2, 0, 40);
      const read = (page: Page) =>
        page.evaluate(() => {
          const s = (window as any).__designerCompare.spread.getActiveSheet();
          return [2, 3, 4, 5].map((r) => s.getValue(r, 0));
        });
      const a = await read(official);
      expect(a[0], 'the trial keeps the source cell').toBe('AAA');
      expect(a[1], 'the trial fills the first dragged row').toBe('AAA');
      expect(await read(ours), 'ours fills exactly like the trial').toEqual(a);
    } finally {
      await official.context().close();
      await ours.context().close();
    }
  });

  test('row and column resize drags end on the same sizes as the trial', async ({
    browser,
  }) => {
    test.slow();
    const official = await winPage(browser, 'official');
    const ours = await winPage(browser, 'ours');
    try {
      for (const page of [official, ours]) {
        await page.evaluate(() => {
          const s = (window as any).__designerCompare.spread.getActiveSheet();
          s.setRowHeight(1, 20);
          s.setColumnWidth(2, 80);
        });
        await page.waitForTimeout(200);
      }
      for (const page of [official, ours]) {
        const g = await gridRect(page);
        const b = await cellXY(page, 1, 2);
        // column boundary between C(2) and D(3), header band:
        await page.mouse.move(b.right, g.y + 5);
        await page.mouse.down();
        await page.mouse.move(b.right + 30, g.y + 5, { steps: 4 });
        await page.mouse.up();
        await page.waitForTimeout(180);
        // row boundary below row 1, inside the row header:
        const r = await cellXY(page, 1, 0);
        await page.mouse.move(g.x + 15, r.bottom);
        await page.mouse.down();
        await page.mouse.move(g.x + 15, r.bottom + 10, { steps: 4 });
        await page.mouse.up();
        await page.waitForTimeout(180);
      }
      const read = (page: Page) =>
        page.evaluate(() => {
          const s = (window as any).__designerCompare.spread.getActiveSheet();
          return { col: s.getColumnWidth(2), row: s.getRowHeight(1) };
        });
      const a = await read(official);
      expect(
        a,
        'the trial resizes 80->110 px and 20->30 px on drags of +30/+10',
      ).toMatchObject({ col: 110, row: 30 });
      expect(await read(ours), 'ours resizes to the same sizes').toEqual(a);
    } finally {
      await official.context().close();
      await ours.context().close();
    }
  });

  test('Shift extends and Ctrl adds selection ranges exactly like the trial', async ({
    browser,
  }) => {
    test.slow();
    const official = await winPage(browser, 'official');
    const ours = await winPage(browser, 'ours');
    const sel = (page: Page) =>
      page.evaluate(() =>
        (window as any).__designerCompare.spread
          .getActiveSheet()
          .getSelections()
          .map(
            (x: {
              row: number;
              col: number;
              rowCount: number;
              colCount: number;
            }) => [x.row, x.col, x.rowCount, x.colCount],
          ),
      );
    try {
      for (const page of [official, ours]) {
        const a = await cellXY(page, 1, 1),
          d = await cellXY(page, 4, 4),
          g = await cellXY(page, 7, 1);
        await page.mouse.click(a.x, a.y);
        await page.keyboard.down('Shift');
        await page.mouse.click(d.x, d.y);
        await page.keyboard.up('Shift');
        await page.waitForTimeout(150);
        await page.keyboard.down('Control');
        await page.mouse.click(g.x, g.y);
        await page.keyboard.up('Control');
        await page.waitForTimeout(150);
      }
      const a = await sel(official);
      expect(a, 'the trial: Shift block then a Ctrl-added cell').toEqual([
        [1, 1, 4, 4],
        [7, 1, 1, 1],
      ]);
      expect(await sel(ours), 'ours selects exactly like the trial').toEqual(a);
    } finally {
      await official.context().close();
      await ours.context().close();
    }
  });
});
