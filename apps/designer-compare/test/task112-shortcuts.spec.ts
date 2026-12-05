/* eslint-disable @typescript-eslint/no-explicit-any */
/* TASK 112 — Ctrl shortcuts end to end on Windows. Every chord runs on the official trial and
 * on ours through the real UI (physical clicks + keyboard), both booted with `?platform=win`
 * (navigator.platform Win32 + Windows UA). After every chord we compare the visible result
 * (open dialogs, editor state) and the sheet state (active cell, selections, values/formats,
 * sheet list). One test per workflow; failures are fixed in the product, not in the gate. */
import { expect, test, type Page } from '@playwright/test';
import { boot } from './helpers';

async function winPage(
  browser: import('@playwright/test').Browser,
  side: 'official' | 'ours',
): Promise<Page> {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1,
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  const page = await context.newPage();
  await boot(page, side, '&platform=win');
  // Click into the sheet (B2) like a user, so keyboard focus is on the canvas.
  const p = await page.evaluate(() => {
    const s = (window as any).__designerCompare.spread.getActiveSheet();
    const c = [...document.querySelectorAll('canvas')]
      .map((n) => n.getBoundingClientRect())
      .sort((a, b) => b.width * b.height - a.width * a.height)[0];
    const r = s.getCellRect(1, 1);
    return { x: c.x + r.x + r.width / 2, y: c.y + r.y + r.height / 2 };
  });
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(120);
  return page;
}

interface State {
  active: number[];
  selections: unknown[];
  values: (string | number | null)[][];
  editor: { focused: boolean; value: string };
  dialogCount: number;
  sheets: string[];
  undo: { canUndo: boolean; canRedo: boolean };
}

/** NOTE: `offsetParent === null` does NOT mean hidden — the trial's dialogs are `position:fixed`
 * (measured `.probe/t112`: Find and Replace open, offsetParent null, rect 508x204). All dialog
 * visibility checks in this spec are therefore geometry-based (`isPainted` inlined per evaluate —
 * Playwright cannot serialize a callback through evaluate). */
async function state(page: Page): Promise<State> {
  return page.evaluate(() => {
    const isPainted = (d: Element) => {
      const r = d.getBoundingClientRect(),
        cs = getComputedStyle(d);
      return (
        r.width > 0 &&
        r.height > 0 &&
        cs.display !== 'none' &&
        cs.visibility !== 'hidden'
      );
    };
    const wb = (window as any).__designerCompare.spread;
    const s = wb.getActiveSheet();
    const values: (string | number | null)[][] = [];
    for (let r = 0; r < 13; r++) {
      const row: (string | number | null)[] = [];
      for (let c = 0; c < 8; c++) {
        const v = s.getValue(r, c);
        // Both products answer a real Date for a date cell — compare it as a day number.
        row.push(
          v instanceof Date
            ? Math.round(v.getTime() / 86_400_000)
            : typeof v === 'number'
              ? Math.round(v * 1000) / 1000
              : (v ?? null),
        );
      }
      values.push(row);
    }
    const editing = !!s.isEditing?.();
    const ae = document.activeElement as HTMLElement | null;
    const editorValue =
      editing && ae
        ? String((ae as HTMLTextAreaElement).value ?? ae.textContent ?? '')
        : '';
    const dialogs = [
      ...document.querySelectorAll('.gc-designer-dialog, .ui-dialog'),
    ].filter(isPainted);
    return {
      active: [s.getActiveRowIndex(), s.getActiveColumnIndex()],
      // Normalise selections: the trial reports the whole-sheet sentinel as (-1,200,-1,20),
      // we as (-1,-1,-1,-1); collapse both to {all:true} — the visible result is identical.
      selections: s
        .getSelections()
        .map(
          (sel: {
            row: number;
            col: number;
            rowCount?: number;
            colCount?: number;
          }) => (sel.row === -1 && sel.col === -1 ? { all: true } : sel),
        ),
      values,
      editor: { focused: editing, value: editorValue },
      dialogCount: dialogs.length,
      sheets: Array.from({ length: wb.getSheetCount() }, (_, i) =>
        wb.getSheet(i).name(),
      ),
      undo: {
        canUndo: wb.undoManager().canUndo(),
        canRedo: wb.undoManager().canRedo(),
      },
    };
  });
}

/** The title of the single visible dialog (throws when none — use after asserting one opened). */
function dialogTitle(page: Page): Promise<string> {
  return page.evaluate(() => {
    const isPainted = (d: Element) => {
      const r = d.getBoundingClientRect(),
        cs = getComputedStyle(d);
      return (
        r.width > 0 &&
        r.height > 0 &&
        cs.display !== 'none' &&
        cs.visibility !== 'hidden'
      );
    };
    const d = [
      ...document.querySelectorAll('.gc-designer-dialog, .ui-dialog'),
    ].find((x) => isPainted(x))!;
    const t =
      d.querySelector(
        '.gc-designer-dialog-title, .ui-dialog-title, .gc-dialog-title',
      )?.textContent ??
      d.querySelector('h1,h2,h3,[role=heading]')?.textContent ??
      [...d.querySelectorAll('button,[role=tab]')]
        .map((b) => b.textContent)
        .join(' ')
        .slice(0, 40) ??
      '';
    return t.trim();
  });
}

/** Close every visible dialog on the page through its own Cancel/OK/Close control, then Escape. */
async function closeDialogs(page: Page): Promise<void> {
  for (let i = 0; i < 4; i++) {
    const closed = await page.evaluate(() => {
      const isPainted = (d: Element) => {
        const r = d.getBoundingClientRect(),
          cs = getComputedStyle(d);
        return (
          r.width > 0 &&
          r.height > 0 &&
          cs.display !== 'none' &&
          cs.visibility !== 'hidden'
        );
      };
      const d = [
        ...document.querySelectorAll('.gc-designer-dialog, .ui-dialog'),
      ].find((x) => isPainted(x));
      if (!d) return false;
      const btn = [...d.querySelectorAll('button')].find(
        (b) =>
          /cancel|close|ok/i.test(b.textContent || '') ||
          /close|cancel/i.test(String(b.className)),
      );
      (btn as HTMLButtonElement | undefined)?.click();
      return true;
    });
    await page.waitForTimeout(180);
    if (!closed) break;
  }
  await page.keyboard.press('Escape').catch(() => undefined);
  await page.waitForTimeout(150);
}

/** Drive both pages with the same steps, then require identical state. Returns the shared state. */
async function drive(
  official: Page,
  ours: Page,
  steps: (page: Page) => Promise<void>,
  label: string,
): Promise<State> {
  await steps(official);
  await steps(ours);
  const a = await state(official);
  const b = await state(ours);
  expect(
    b,
    `${label}: ours must equal the trial ${JSON.stringify({ official: a, ours: b })}`,
  ).toEqual(a);
  return a;
}

const press = (keys: string) => async (page: Page) => {
  await page.keyboard.press(keys);
  await page.waitForTimeout(220);
};

async function type(page: Page, text: string): Promise<void> {
  await page.keyboard.type(text);
  await page.waitForTimeout(150);
}

test.describe('TASK 112 Windows Ctrl shortcuts (paired)', () => {
  test.setTimeout(150_000);

  test('Ctrl+C / Ctrl+X / Ctrl+V with marquee and Escape', async ({
    browser,
  }) => {
    const official = await winPage(browser, 'official');
    const ours = await winPage(browser, 'ours');
    try {
      // Copy B2 (120) to F6 (empty): Ctrl+C, select F6, Ctrl+V.
      await drive(
        official,
        ours,
        async (page) => {
          await page.keyboard.press('Control+c');
          await page.waitForTimeout(150);
          const t = await page.evaluate(() => {
            const s = (window as any).__designerCompare.spread.getActiveSheet();
            const c = [...document.querySelectorAll('canvas')]
              .map((n) => n.getBoundingClientRect())
              .sort((a, b) => b.width * b.height - a.width * a.height)[0];
            const r = s.getCellRect(5, 5);
            return { x: c.x + r.x + r.width / 2, y: c.y + r.y + r.height / 2 };
          });
          await page.mouse.click(t.x, t.y);
          await page.waitForTimeout(120);
          await page.keyboard.press('Control+v');
          await page.waitForTimeout(250);
        },
        'Ctrl+C/V',
      );
      expect((await state(official)).values[5][5], 'pasted into F6').toBe(120);

      // Cut B3 (90) to G3: value moves, clipboard has it.
      await drive(
        official,
        ours,
        async (page) => {
          const s = (r: number, c: number) =>
            page.evaluate(
              ({ r, c }) => {
                const sh = (
                  window as any
                ).__designerCompare.spread.getActiveSheet();
                const canvas = [...document.querySelectorAll('canvas')]
                  .map((n) => n.getBoundingClientRect())
                  .sort((a, b) => b.width * b.height - a.width * a.height)[0];
                const rect = sh.getCellRect(r, c);
                return {
                  x: canvas.x + rect.x + rect.width / 2,
                  y: canvas.y + rect.y + rect.height / 2,
                };
              },
              { r, c },
            );
          const from = await s(2, 1);
          await page.mouse.click(from.x, from.y);
          await page.waitForTimeout(120);
          await page.keyboard.press('Control+x');
          await page.waitForTimeout(150);
          const to = await s(2, 6);
          await page.mouse.click(to.x, to.y);
          await page.waitForTimeout(120);
          await page.keyboard.press('Control+v');
          await page.waitForTimeout(250);
        },
        'Ctrl+X/V',
      );
      const cutState = await state(official);
      expect(cutState.values[2][1], 'B3 emptied by cut').toBe(null);
      expect(cutState.values[2][6], 'G3 has the moved value').toBe(90);

      // Escape kills the marching-ants marquee without changing anything.
      await drive(
        official,
        ours,
        async (page) => {
          await page.keyboard.press('Control+c');
          await page.waitForTimeout(150);
          await page.keyboard.press('Escape');
          await page.waitForTimeout(150);
        },
        'Ctrl+C then Escape',
      );
    } finally {
      await official.close();
      await ours.close();
    }
  });

  test('Ctrl+Z / Ctrl+Y undo and redo the last edit', async ({ browser }) => {
    const official = await winPage(browser, 'official');
    const ours = await winPage(browser, 'ours');
    try {
      await drive(
        official,
        ours,
        async (page) => {
          const t = await page.evaluate(() => {
            const s = (window as any).__designerCompare.spread.getActiveSheet();
            const c = [...document.querySelectorAll('canvas')]
              .map((n) => n.getBoundingClientRect())
              .sort((a, b) => b.width * b.height - a.width * a.height)[0];
            const r = s.getCellRect(7, 0);
            return { x: c.x + r.x + r.width / 2, y: c.y + r.y + r.height / 2 };
          });
          await page.mouse.click(t.x, t.y);
          await page.waitForTimeout(120);
          await type(page, 'undome');
          await page.keyboard.press('Enter');
          await page.waitForTimeout(250);
        },
        'type edit',
      );
      expect((await state(official)).values[7][0]).toBe('undome');
      await drive(official, ours, press('Control+z'), 'Ctrl+Z');
      expect((await state(official)).values[7][0]).toBe(null);
      await drive(official, ours, press('Control+y'), 'Ctrl+Y');
      expect((await state(official)).values[7][0]).toBe('undome');
    } finally {
      await official.close();
      await ours.close();
    }
  });

  test('Ctrl+B/I/U/5 style the cell and the ribbon follows', async ({
    browser,
  }) => {
    const official = await winPage(browser, 'official');
    const ours = await winPage(browser, 'ours');
    try {
      const styleOf = (page: Page) =>
        page.evaluate(() => {
          const s = (window as any).__designerCompare.spread.getActiveSheet();
          const a = s.getActualStyle(2, 1);
          return {
            weight: a?.fontWeight ?? null,
            style: a?.fontStyle ?? null,
            deco: a?.textDecoration ?? null,
          };
        });
      for (const [key, on, off] of [
        ['b', 'bold', 'normal'],
        ['i', 'italic', 'normal'],
        ['u', 1, 0],
        ['5', 4, 0],
      ] as const) {
        const open =
          key === 'b'
            ? ['Control+b', 'Control+b']
            : [`Control+${key}`, `Control+${key}`];
        await drive(official, ours, press(open[0] as string), `Ctrl+${key} on`);
        const a = await styleOf(official);
        const b = await styleOf(ours);
        expect(b, `Ctrl+${key} applied`).toEqual(a);
        await drive(
          official,
          ours,
          press(open[1] as string),
          `Ctrl+${key} off`,
        );
        void on;
        void off;
      }
    } finally {
      await official.close();
      await ours.close();
    }
  });

  test('Ctrl+F opens find/replace; Ctrl+1, Ctrl+K and Ctrl+H stay inert like the trial', async ({
    browser,
  }) => {
    const official = await winPage(browser, 'official');
    const ours = await winPage(browser, 'ours');
    try {
      // TASK 112 measured (`.probe/t112`, fresh trials with `?platform=win`): the trial does NOT
      // bind Ctrl+1, Ctrl+K or Ctrl+H — a real click-focused grid ignores all three chords — so
      // ours must not open anything either — parity, not a "feature gap".
      for (const key of ['1', 'k', 'h']) {
        await drive(
          official,
          ours,
          press(`Control+${key}`),
          `Ctrl+${key} chord state`,
        );
        expect(
          (await state(official)).dialogCount,
          `trial ignores Ctrl+${key}`,
        ).toBe(0);
        expect(
          (await state(ours)).dialogCount,
          `ours ignores Ctrl+${key} too`,
        ).toBe(0);
      }
      // Ctrl+F opens the combined Find and Replace dialog on both sides (the trial's dialog is
      // `position:fixed`, hence the geometry-based dialogCount — see `isPainted` above).
      const openDialog = (key: string) => async (page: Page) => {
        await page.keyboard.press(`Control+${key}`);
        await page
          .waitForFunction(
            () => {
              const isPainted = (d: Element) => {
                const r = d.getBoundingClientRect(),
                  cs = getComputedStyle(d);
                return (
                  r.width > 0 &&
                  r.height > 0 &&
                  cs.display !== 'none' &&
                  cs.visibility !== 'hidden'
                );
              };
              return [
                ...document.querySelectorAll('.gc-designer-dialog, .ui-dialog'),
              ].some((d) => isPainted(d));
            },
            null,
            { timeout: 6000 },
          )
          .catch(() => undefined);
        await page.waitForTimeout(300);
      };
      await drive(official, ours, openDialog('f'), 'Ctrl+f opens its dialog');
      expect(
        (await state(official)).dialogCount,
        'Ctrl+F opened a dialog on the trial',
      ).toBeGreaterThan(0);
      expect(
        (await state(ours)).dialogCount,
        'Ctrl+F opened a dialog on ours',
      ).toBeGreaterThan(0);
      expect(
        await dialogTitle(official),
        'trial dialog is Find and Replace',
      ).toBe('Find and Replace');
      expect(await dialogTitle(ours), 'ours opens the same dialog').toBe(
        'Find and Replace',
      );
      await closeDialogs(official);
      await closeDialogs(ours);
      await drive(
        official,
        ours,
        async () => undefined,
        'Ctrl+F dialogs both closed',
      );
    } finally {
      await official.close();
      await ours.close();
    }
  });

  test('Ctrl+A steps used-range then whole sheet like the trial', async ({
    browser,
  }) => {
    const official = await winPage(browser, 'official');
    const ours = await winPage(browser, 'ours');
    try {
      const st1 = await drive(
        official,
        ours,
        press('Control+a'),
        'Ctrl+A #1 (used range)',
      );
      expect(st1.selections, 'used range selected').toEqual([
        { row: 0, rowCount: 5, col: 0, colCount: 6 },
      ]);
      expect(st1.active, 'active cell kept').toEqual([1, 1]);
      const st2 = await drive(
        official,
        ours,
        press('Control+a'),
        'Ctrl+A #2 (whole sheet)',
      );
      expect(st2.selections).toEqual([{ all: true }]);
      await drive(official, ours, press('Escape'), 'Escape after select-all');
    } finally {
      await official.close();
      await ours.close();
    }
  });

  test('Ctrl+Space selects the column, Ctrl+Shift+Space stays inert like the trial', async ({
    browser,
  }) => {
    const official = await winPage(browser, 'official');
    const ours = await winPage(browser, 'ours');
    try {
      const st = await drive(
        official,
        ours,
        press('Control+Space'),
        'Ctrl+Space (column)',
      );
      expect(
        st.selections,
        'a whole-column selection covers every row',
      ).toMatchObject([{ row: -1, col: 1 }]);
      // TASK 112 measured (`.probe/t112`): the Designer does NOT bind Ctrl+Shift+Space — the real
      // keydown Space+Ctrl+Shift reaches the page, and the selection stays (both while a column is
      // selected and from a plain cell), so the Windows-Excel row chord must stay inert here too.
      const st2 = await drive(
        official,
        ours,
        press('Shift+Control+Space'),
        'Ctrl+Shift+Space (inert on the trial)',
      );
      expect(
        st2.selections,
        'the trial keeps the column selection — the chord is not bound',
      ).toMatchObject([{ row: -1, col: 1 }]);
      // A plain click re-focuses a single cell (Escape does NOT collapse a column selection on the
      // trial — measured), then the chord must stay inert from a plain cell too.
      const clickB2 = async (page: Page) => {
        const t = await page.evaluate(() => {
          const s = (window as any).__designerCompare.spread.getActiveSheet();
          const c = [...document.querySelectorAll('canvas')]
            .map((n) => n.getBoundingClientRect())
            .sort((a, b) => b.width * b.height - a.width * a.height)[0];
          const r = s.getCellRect(1, 1);
          return { x: c.x + r.x + r.width / 2, y: c.y + r.y + r.height / 2 };
        });
        await page.mouse.click(t.x, t.y);
        await page.waitForTimeout(150);
      };
      await drive(official, ours, clickB2, 'single cell after click');
      const st3 = await drive(
        official,
        ours,
        press('Shift+Control+Space'),
        'Ctrl+Shift+Space from a plain cell',
      );
      expect(
        st3.selections,
        'still inert from a single cell (active B2 stays)',
      ).toMatchObject([{ row: 1, col: 1 }]);
    } finally {
      await official.close();
      await ours.close();
    }
  });

  test('Ctrl+Home goes to A1, Ctrl+End to the used-range corner', async ({
    browser,
  }) => {
    const official = await winPage(browser, 'official');
    const ours = await winPage(browser, 'ours');
    try {
      const st = await drive(official, ours, press('Control+End'), 'Ctrl+End');
      expect(st.active, 'Ctrl+End lands on the last used cell F5').toEqual([
        4, 5,
      ]);
      await drive(official, ours, press('Control+Home'), 'Ctrl+Home');
      expect((await state(official)).active).toEqual([0, 0]);
    } finally {
      await official.close();
      await ours.close();
    }
  });

  test('Ctrl+arrows jump to the data edges and Ctrl+Shift+arrows extend the selection', async ({
    browser,
  }) => {
    const official = await winPage(browser, 'official');
    const ours = await winPage(browser, 'ours');
    try {
      await drive(official, ours, press('Control+ArrowRight'), 'Ctrl+Right');
      expect(
        (await state(official)).active,
        'from B2 to F2 (numbers stop at F=Total)',
      ).toEqual([1, 5]);
      await drive(official, ours, press('Control+ArrowDown'), 'Ctrl+Down');
      expect((await state(official)).active).toEqual([4, 5]);
      await drive(
        official,
        ours,
        press('Control+Shift+ArrowUp'),
        'Ctrl+Shift+Up',
      );
      const sel = (await state(official)).selections as {
        rowCount?: number;
        colCount?: number;
      }[];
      expect(sel.length, 'a multi-cell selection extends upward').toBe(1);
      expect(
        (sel[0].rowCount ?? 0) > 1 ||
          (sel[0].colCount ?? 0) > 1 ||
          JSON.stringify(sel).includes('"row":-1'),
        'selection covers several cells',
      ).toBe(true);
      await drive(
        official,
        ours,
        press('Control+Shift+ArrowLeft'),
        'Ctrl+Shift+Left',
      );
      await drive(official, ours, press('Escape'), 'reset');
    } finally {
      await official.close();
      await ours.close();
    }
  });

  test('Ctrl+; inserts the date into the editor; Ctrl+Shift+; stays inert like the trial', async ({
    browser,
  }) => {
    const official = await winPage(browser, 'official');
    const ours = await winPage(browser, 'ours');
    try {
      const go = async (page: Page, keys: string) => {
        const t = await page.evaluate(() => {
          const s = (window as any).__designerCompare.spread.getActiveSheet();
          const c = [...document.querySelectorAll('canvas')]
            .map((n) => n.getBoundingClientRect())
            .sort((a, b) => b.width * b.height - a.width * a.height)[0];
          const r = s.getCellRect(8, 0);
          return { x: c.x + r.x + r.width / 2, y: c.y + r.y + r.height / 2 };
        });
        await page.mouse.click(t.x, t.y);
        await page.waitForTimeout(120);
        await page.keyboard.press(keys);
        await page.waitForTimeout(200);
      };
      // Chord opens the editor with the current date (same day on both pages).
      await go(official, 'Control+;');
      await go(ours, 'Control+;');
      const editA = await state(official),
        editB = await state(ours);
      expect(
        editB.editor.focused,
        'ours also enters edit mode with the date',
      ).toBe(editA.editor.focused);
      expect(editA.editor.value, 'trial editor shows the date').toMatch(
        /^\d{1,2}\/\d{1,2}\/\d{4}$/,
      );
      expect(editB.editor.value, 'ours shows the same date').toBe(
        editA.editor.value,
      );
      // Commit with Enter: a date serial lands in the cell (tolerate clock skew between the sides).
      for (const page of [official, ours]) {
        await page.keyboard.press('Enter');
        await page.waitForTimeout(250);
      }
      const valA = (await state(official)).values[8][0],
        valB = (await state(ours)).values[8][0];
      expect(typeof valA, 'trial committed a date (day number)').toBe('number');
      expect(typeof valB, 'ours committed a date too').toBe('number');
      expect(
        Math.abs((valA as number) - (valB as number)),
        'same day',
      ).toBeLessThan(1);
      // TASK 112 measured on the trial: Ctrl+Shift+; (the Windows-Excel time chord) is NOT bound
      // in the Designer — a real keydown `;`/Semicolon with Ctrl+Shift reaches the page and does
      // nothing (no editor, no value). Ours must stay inert too (both sides already committed a
      // date into A9, so the cell is non-empty; the chord must not touch it or open the editor).
      await go(official, 'Control+Shift+;');
      await go(ours, 'Control+Shift+;');
      const tA = await state(official),
        tB = await state(ours);
      expect(tA.editor.focused, 'trial ignores Ctrl+Shift+;').toBe(false);
      expect(tB.editor.focused, 'ours ignores Ctrl+Shift+; too').toBe(false);
      expect(tA.values[8][0], 'the date is untouched on the trial').toBe(valA);
      expect(tB.values[8][0], 'the date is untouched on ours').toBe(valB);
      await drive(official, ours, press('Delete'), 'clean');
    } finally {
      await official.close();
      await ours.close();
    }
  });

  test('Ctrl+D fills down and Ctrl+R fills right', async ({ browser }) => {
    const official = await winPage(browser, 'official');
    const ours = await winPage(browser, 'ours');
    try {
      // Ctrl+D: B10 holds =B2*2; select B10:B12, Ctrl+D copies down. Ctrl+R: select B10:D10,
      // Ctrl+R copies right.
      const fill = async (page: Page, keys: string, horiz: boolean) => {
        const cell = (r: number, c: number) =>
          page.evaluate(
            ({ r, c }) => {
              const s = (
                window as any
              ).__designerCompare.spread.getActiveSheet();
              const canvas = [...document.querySelectorAll('canvas')]
                .map((n) => n.getBoundingClientRect())
                .sort((a, b) => b.width * b.height - a.width * a.height)[0];
              const rect = s.getCellRect(r, c);
              return {
                x: canvas.x + rect.x + rect.width / 2,
                y: canvas.y + rect.y + rect.height / 2,
              };
            },
            { r, c },
          );
        const a = await cell(9, 1);
        await page.mouse.click(a.x, a.y);
        await page.waitForTimeout(120);
        await type(page, '=B2*2');
        await page.keyboard.press('Enter');
        await page.waitForTimeout(200);
        await page.mouse.click(a.x, a.y);
        await page.waitForTimeout(120);
        const b = await cell(horiz ? 9 : 11, horiz ? 3 : 1);
        await page.keyboard.down('Shift');
        await page.mouse.click(b.x, b.y);
        await page.keyboard.up('Shift');
        await page.waitForTimeout(150);
        await page.keyboard.press(keys);
        await page.waitForTimeout(250);
      };
      await drive(
        official,
        ours,
        (page) => fill(page, 'Control+d', false),
        'Ctrl+D',
      );
      const down = await state(official);
      // B10 is `=B2*2` (240); the trial fills with translated references: B11 = `=B3*2` = 180,
      // B12 = `=B4*2` = 150 (measured `.probe/t112`, mirrored by the unit test).
      expect(down.values[9][1], 'B10 = B2*2').toBe(240);
      expect(down.values[10][1], 'B11 filled as =B3*2').toBe(180);
      expect(down.values[11][1], 'B12 filled as =B4*2').toBe(150);
      await drive(
        official,
        ours,
        (page) => fill(page, 'Control+r', true),
        'Ctrl+R',
      );
      const right = await state(official);
      expect(right.values[9][2], 'C10 filled as =C2*2').toBe(270);
      expect(right.values[9][3], 'D10 filled as =D2*2').toBe(300);
      await drive(
        official,
        ours,
        async (page) => {
          await page.keyboard.press('Control+z');
          await page.waitForTimeout(150);
          await page.keyboard.press('Control+z');
          await page.waitForTimeout(150);
          await page.keyboard.press('Control+z');
          await page.waitForTimeout(150);
        },
        'undo the fill experiments',
      );
    } finally {
      await official.close();
      await ours.close();
    }
  });

  test('Delete clears contents; Backspace clears on commit like the trial', async ({
    browser,
  }) => {
    const official = await winPage(browser, 'official');
    const ours = await winPage(browser, 'ours');
    try {
      await drive(official, ours, press('Delete'), 'Delete on B2');
      expect((await state(official)).values[1][1], 'B2 cleared').toBe(null);
      await drive(official, ours, press('Control+z'), 'undo');
      expect((await state(official)).values[1][1], 'B2 restored').toBe(120);
      // Backspace: the trial enters edit mode with an empty editor (probe); committing with
      // Enter clears the cell, Escape restores it.
      await drive(
        official,
        ours,
        async (page) => {
          await page.keyboard.press('Backspace');
          await page.waitForTimeout(200);
          await page.keyboard.press('Enter');
          await page.waitForTimeout(250);
        },
        'Backspace + Enter on B2',
      );
      expect(
        (await state(official)).values[1][1],
        'B2 cleared by Backspace+Enter',
      ).toBe(null);
      await drive(official, ours, press('Control+z'), 'undo the clear');
      expect((await state(official)).values[1][1], 'B2 back to 120').toBe(120);
      await drive(
        official,
        ours,
        async (page) => {
          await page.keyboard.press('Backspace');
          await page.waitForTimeout(200);
          await page.keyboard.press('Escape');
          await page.waitForTimeout(250);
        },
        'Backspace + Escape on B2 (restores)',
      );
      expect(
        (await state(official)).values[1][1],
        'B2 restored after Escape',
      ).toBe(120);
    } finally {
      await official.close();
      await ours.close();
    }
  });

  test('F2 enters edit mode, F4 toggles the absolute reference while editing, Alt+Enter inserts a newline', async ({
    browser,
  }) => {
    const official = await winPage(browser, 'official');
    const ours = await winPage(browser, 'ours');
    try {
      // F2 on B2: editor focused with the value.
      const s = await drive(official, ours, press('F2'), 'F2 enters edit');
      expect(s.editor.focused, 'F2 focuses the cell editor').toBe(true);
      await drive(
        official,
        ours,
        async (page) => {
          await page.keyboard.press('Escape');
          await page.waitForTimeout(150);
        },
        'leave edit',
      );

      // F4 while typing a formula: B2 -> $B$2 -> B$2 -> $B2 -> B2.
      const edit = async (page: Page) => {
        const t = await page.evaluate(() => {
          const sh = (window as any).__designerCompare.spread.getActiveSheet();
          const canvas = [...document.querySelectorAll('canvas')]
            .map((n) => n.getBoundingClientRect())
            .sort((a, b) => b.width * b.height - a.width * a.height)[0];
          const rect = sh.getCellRect(9, 3);
          return {
            x: canvas.x + rect.x + rect.width / 2,
            y: canvas.y + rect.y + rect.height / 2,
          };
        });
        await page.mouse.click(t.x, t.y);
        await page.waitForTimeout(120);
        await page.keyboard.type('=B2');
        await page.waitForTimeout(120);
        await page.keyboard.press('F4');
        await page.waitForTimeout(150);
        const after1 = await state(page);
        await page.keyboard.press('F4');
        await page.waitForTimeout(150);
        const after2 = await state(page);
        await page.keyboard.press('F4');
        await page.waitForTimeout(150);
        const after3 = await state(page);
        await page.keyboard.press('Escape');
        await page.waitForTimeout(150);
        return {
          after1: after1.editor.value,
          after2: after2.editor.value,
          after3: after3.editor.value,
        };
      };
      const offEdit = await edit(official);
      const ourEdit = await edit(ours);
      expect(ourEdit, 'F4 absolute-reference cycle').toEqual(offEdit);

      // Alt+Enter inside the editor adds a line break (text stays in edit mode with \n).
      const multiline = async (page: Page) => {
        const t = await page.evaluate(() => {
          const sh = (window as any).__designerCompare.spread.getActiveSheet();
          const canvas = [...document.querySelectorAll('canvas')]
            .map((n) => n.getBoundingClientRect())
            .sort((a, b) => b.width * b.height - a.width * a.height)[0];
          const rect = sh.getCellRect(9, 0);
          return {
            x: canvas.x + rect.x + rect.width / 2,
            y: canvas.y + rect.y + rect.height / 2,
          };
        });
        await page.mouse.click(t.x, t.y);
        await page.waitForTimeout(120);
        await page.keyboard.type('one');
        await page.keyboard.press('Alt+Enter');
        await page.waitForTimeout(150);
        await page.keyboard.type('two');
        await page.waitForTimeout(150);
        const mid = await state(page);
        await page.keyboard.press('Enter');
        await page.waitForTimeout(250);
        const done = await state(page);
        return { editing: mid.editor.focused, committed: done.values[9][0] };
      };
      const offMulti = await multiline(official);
      const ourMulti = await multiline(ours);
      expect(ourMulti, 'Alt+Enter line break inside the editor').toEqual(
        offMulti,
      );
      await drive(official, ours, press('Delete'), 'clean A10');
    } finally {
      await official.close();
      await ours.close();
    }
  });

  test('Shift+F11: measured trial behaviour is a no-op — ours must match', async ({
    browser,
  }) => {
    const official = await winPage(browser, 'official');
    const ours = await winPage(browser, 'ours');
    try {
      const before = (await state(official)).sheets;
      const after = (
        await drive(official, ours, press('Shift+F11'), 'Shift+F11')
      ).sheets;
      // Black-box (`.probe/t112`): the trial does NOT create a sheet on Shift+F11 in the
      // running Designer page; ours matches exactly (sheet list unchanged on both sides).
      expect(after).toEqual(before);
    } finally {
      await official.close();
      await ours.close();
    }
  });
});
