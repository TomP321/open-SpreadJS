/* eslint-disable @typescript-eslint/no-explicit-any */
/* TASK 112 item 3 — the clipboard Excel for Windows produces. Both sides are booted with
 * `?platform=win` (navigator.platform Win32 + Windows UA); the payload is written to the real
 * system clipboard and pasted with a trusted Ctrl+V, so each side runs its own paste pipeline on
 * the SAME bytes. Reference values/formats/styles: measured on the trial (`.probe/t112` scans,
 * en-US locale); mirrored by the unit gate `packages/spread-sheets/test/task112-excel-clipboard.test.ts`. */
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
  return page;
}

/** Click a cell like a user would (physical mouse on the canvas) so the sheet has the focus. */
async function clickCell(page: Page, row: number, col: number): Promise<void> {
  const p = await page.evaluate(
    ({ row, col }) => {
      const s = (window as any).__designerCompare.spread.getActiveSheet();
      const c = [...document.querySelectorAll('canvas')]
        .map((n) => n.getBoundingClientRect())
        .sort((a, b) => b.width * b.height - a.width * a.height)[0];
      const r = s.getCellRect(row, col);
      return { x: c.x + r.x + r.width / 2, y: c.y + r.y + r.height / 2 };
    },
    { row, col },
  );
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(120);
}

/** Put a Windows-clipboard payload on the system clipboard (text/plain + optional text/html). */
async function writeClipboard(
  page: Page,
  data: Record<string, string>,
): Promise<void> {
  await page.evaluate(async (data) => {
    const record: Record<string, Blob> = {};
    for (const [type, text] of Object.entries(data))
      record[type] = new Blob([text], { type });
    await navigator.clipboard.write([new ClipboardItem(record)]);
  }, data);
  await page.waitForTimeout(120);
}

/** Read the system clipboard back (types + payloads) — what our Ctrl+C must produce. */
async function readClipboard(
  page: Page,
): Promise<{ types: string[]; text: string; html: string }> {
  return page.evaluate(async () => {
    const items = await navigator.clipboard.read();
    const types = items.flatMap((item) => [...item.types]).sort();
    const read = async (type: string): Promise<string> => {
      for (const item of items) {
        const found = item.types.find((t) => t === type);
        if (!found) continue;
        return await (await item.getType(found)).text();
      }
      return '';
    };
    return {
      types,
      text: await read('text/plain'),
      html: await read('text/html'),
    };
  });
}

interface PastedCell {
  value: unknown;
  format: string | null;
  font: string;
  weight: string | null;
  style: string | null;
  fore: string | null;
  back: string | null;
  hAlign: number | null;
  vAlign: number | null;
  wrap: boolean | null;
}

interface SerializedCell {
  value?: unknown;
  style?: {
    formatter?: string;
    autoFormatter?: { formatCached?: string };
    font?: string;
    fontWeight?: string;
    fontStyle?: string;
    foreColor?: string;
    backColor?: string;
    hAlign?: number;
    vAlign?: number;
    wordWrap?: boolean;
  };
}

/**
 * The pasted rectangle, read through the public API on either side (`sheet.toJSON()` — the only
 * place where the trial's `autoFormatter` cell-type slot is visible).
 * Normalisations (documented, identical for the two products):
 *  - a date is compared as its serial (both store `/OADate(n)/`, ours may answer a Date object);
 *  - the trial keeps a pasted Excel format in `style.autoFormatter.formatCached` (a cell-type slot)
 *    while ours keeps the same format string in `style.formatter` — the same rendering either way,
 *    so the effective format string is what is compared;
 *  - font strings are compared case-insensitively with quotes and space runs folded.
 */
async function pasted(
  page: Page,
  row: number,
  col: number,
  rowCount: number,
  colCount: number,
): Promise<PastedCell[][]> {
  return page.evaluate(
    ({ row, col, rowCount, colCount }) => {
      const s = (window as any).__designerCompare.spread.getActiveSheet();
      const json = s.toJSON();
      const table = json.data?.dataTable ?? {};
      const fold = (value: unknown): string =>
        String(value ?? '')
          .toLowerCase()
          .replaceAll(/["']/g, '')
          .replace(/\s+/g, ' ')
          .trim();
      const normalize = (value: unknown): unknown => {
        if (value instanceof Date) {
          // Same convention as both products' serialiser (1900 leap-year quirk included).
          const raw =
            (Date.UTC(
              value.getFullYear(),
              value.getMonth(),
              value.getDate(),
              value.getHours(),
              value.getMinutes(),
              value.getSeconds(),
            ) -
              Date.UTC(1899, 11, 31)) /
            86400000;
          return raw >= 60 ? raw + 1 : raw;
        }
        if (typeof value === 'string') {
          const date = /^\/OADate\((-?[\d.]+)\)\/$/.exec(value);
          if (date) return Number(date[1]);
        }
        return value ?? null;
      };
      const grid: PastedCell[][] = [];
      for (let r = 0; r < rowCount; r++) {
        const line: PastedCell[] = [];
        for (let c = 0; c < colCount; c++) {
          // The public JSON cell records report optional style and value fields.
          const record =
            (table as Record<string, Record<string, SerializedCell>>)[
              `${row + r}`
            ]?.[`${col + c}`] ?? {};
          const style = record.style ?? {};
          line.push({
            value: normalize(record.value),
            format:
              style.formatter ?? style.autoFormatter?.formatCached ?? null,
            font: fold(style.font),
            weight: style.fontWeight ?? null,
            style: style.fontStyle ?? null,
            fore: style.foreColor ?? null,
            back: style.backColor ?? null,
            hAlign: style.hAlign ?? null,
            vAlign: style.vAlign ?? null,
            wrap: style.wordWrap ?? null,
          });
        }
        grid.push(line);
      }
      return grid;
    },
    { row, col, rowCount, colCount },
  );
}

/** A realistic Excel-for-Windows `text/html` payload: class styles, mso formats, merges, x:num. */
const EXCEL_HTML = [
  '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">',
  '<head><meta name=Generator content="Microsoft Excel 15">',
  '<style id=WorkbookStyles>',
  '.s1{border:none;font-family:Calibri;vertical-align:bottom;}',
  '.s2{border:none;mso-number-format:"\\$"\\#,\\#\\#0\\.00;}',
  '.s3{border:none;mso-number-format:"0\\.00\\%";}',
  '.a2{border:none;text-align:right;}',
  '.a3{border:none;background:#ffff00;}',
  '.a4{border:none;font-style:italic;text-decoration:underline;}',
  '</style></head><body>',
  "<table border=0 cellpadding=0 cellspacing=0 style='border-collapse: collapse;table-layout: fixed'>",
  '<col width=90><col width=90>',
  "<tr><td class=s1 colspan=2 height=20 style='height:15.0pt'>Q1 Report</td></tr>",
  '<tr><td class=s1 x:num="1234.5">1,234.50</td><td class=s3 x:num="0.125">12.50%</td></tr>',
  '<tr><td class=s2 x:num="9876.543">$9,876.54</td><td class=s1 x:str><font color="#ff0000">red</font></td></tr>',
  '<tr><td class=a1>left</td><td class=a2>right</td></tr>',
  '<tr><td class=a3 x:num="45657">12/31/2024</td><td class=a4>ital</td></tr>',
  '<tr><td class=s1 rowspan=2>tall</td><td class=s1>x2</td></tr>',
  '<tr><td class=s1>y2</td></tr>',
  '</table></body></html>',
].join('\n');
// Excel writes CRLF here; the trial runs its paste auto-formatter on the PLAIN-text flavour of the
// cell and does not strip the trailing `\r`, so with CRLF it keeps the values but caches no
// formats (measured). The paired gate below uses the payload the trial recognises (LF); the CRLF
// variant is asserted for its values, and our CRLF-safe behaviour is mirrored in the unit test.
const EXCEL_TEXT = [
  'Q1 Report\t',
  '1,234.50\t12.50%',
  '$9,876.54\tred',
  'left\tright',
  '12/31/2024\tital',
  'tall\tx2',
  '\ty2',
].join('\n');

test.describe('TASK 112 Excel clipboard on Windows (paired)', () => {
  test.setTimeout(180_000);

  test('pasting Excel HTML keeps the same values, formats, styles and merges', async ({
    browser,
  }) => {
    const official = await winPage(browser, 'official');
    const ours = await winPage(browser, 'ours');
    try {
      for (const page of [official, ours]) {
        await clickCell(page, 8, 0);
        await writeClipboard(page, {
          'text/html': EXCEL_HTML,
          'text/plain': EXCEL_TEXT,
        });
        await page.keyboard.press('Control+v');
        await page.waitForTimeout(700);
      }
      const a = await pasted(official, 8, 0, 7, 2);
      const b = await pasted(ours, 8, 0, 7, 2);
      expect(b, 'ours pastes exactly what the trial keeps').toEqual(a);
      // The trial's model, restated so a silent change on either side is visible:
      expect(a[0][0].value, 'the merged header keeps its value').toBe(
        'Q1 Report',
      );
      expect(a[0][1].value, 'the covered cell keeps no value').toBeNull();
      expect(a[0][1].font, 'the covered cell keeps the style').toContain(
        'calibri',
      );
      expect(
        a[1][0],
        'the DISPLAYED text decides the number and its format',
      ).toMatchObject({ value: 1234.5, format: '#,##0.00' });
      expect(a[1][1], 'a percentage keeps 0.00%').toMatchObject({
        value: 0.125,
        format: '0.00%',
      });
      expect(
        a[2][0],
        'mso-number-format wins over the detected one',
      ).toMatchObject({ value: 9876.54, format: '"$"#,##0.00' });
      expect(a[2][1], 'a clipboard <font color> stays verbatim').toMatchObject({
        value: 'red',
        fore: '#ff0000',
      });
      expect(a[3][1], 'text-align:right becomes hAlign 2').toMatchObject({
        value: 'right',
        hAlign: 2,
      });
      expect(a[4][0], 'the date keeps its serial and M/d/yyyy').toMatchObject({
        format: 'M/d/yyyy',
      });
      expect(a[4][0].value, '12/31/2024 is serial 45657 on both sides').toBe(
        45657,
      );
      expect(a[4][1], 'italic + underline survive').toMatchObject({
        value: 'ital',
        style: 'italic',
      });
      expect(
        a[3][0].wrap,
        'pasted cells wrap and sit in the middle like the trial',
      ).toBe(true);
      expect(a[3][0].vAlign).toBe(1);
      const spans = await Promise.all(
        [official, ours].map((page) =>
          page.evaluate(() => {
            const s = (window as any).__designerCompare.spread.getActiveSheet();
            const GC = (window as any).GC;
            const range = new GC.Spread.Sheets.Range(8, 0, 7, 2);
            return JSON.stringify(
              s
                .getSpans(range)
                .map(
                  (x: {
                    row: number;
                    col: number;
                    rowCount: number;
                    colCount: number;
                  }) => [x.row, x.col, x.rowCount, x.colCount],
                ),
            );
          }),
        ),
      );
      expect(spans[1], 'ours recreates the merges exactly like the trial').toBe(
        spans[0],
      );
      expect(spans[0], 'the trial turns colspan/rowspan into real merges').toBe(
        JSON.stringify([
          [8, 0, 1, 2],
          [13, 0, 2, 1],
        ]),
      );
      const sel = await Promise.all(
        [official, ours].map((page) =>
          page.evaluate(() =>
            JSON.stringify(
              (window as any).__designerCompare.spread
                .getActiveSheet()
                .getSelections(),
            ),
          ),
        ),
      );
      expect(sel[1], 'the pasted block is selected on both sides').toBe(sel[0]);
      // One Ctrl+Z must undo the whole paste on both sides (values, formats and styles).
      for (const page of [official, ours]) {
        await page.keyboard.press('Control+z');
        await page.waitForTimeout(400);
      }
      const clearedA = await pasted(official, 8, 0, 7, 2);
      const clearedB = await pasted(ours, 8, 0, 7, 2);
      expect(clearedB, 'undo restores the same state on ours').toEqual(
        clearedA,
      );
      expect(
        clearedA.flat().every((cell) => cell.value === null),
        'both sides are empty again',
      ).toBe(true);
    } finally {
      await official.close();
      await ours.close();
    }
  });

  test('a plain tab-separated paste re-types values and formats identically', async ({
    browser,
  }) => {
    const official = await winPage(browser, 'official');
    const ours = await winPage(browser, 'ours');
    try {
      const lines = [
        '1,234',
        '1,234.50',
        '12.50%',
        '$9,876.54',
        '($1,234.56)',
        '1e5',
        '12/31/2024',
        '12/31/2024 3:45 PM',
        '3:45 PM',
        '10-5',
        '42',
        '00123',
        '1.234,56',
        'red',
      ];
      for (const page of [official, ours]) {
        await clickCell(page, 8, 0);
        await writeClipboard(page, { 'text/plain': lines.join('\n') });
        await page.keyboard.press('Control+v');
        await page.waitForTimeout(700);
      }
      const a = await pasted(official, 8, 0, lines.length, 1);
      const b = await pasted(ours, 8, 0, lines.length, 1);
      // NOTE (measured, `.probe/t112`): the trial splits the plain-text flavour on `\n` and keeps a
      // trailing `\r` on the cell text, so with Windows CRLF data its paste auto-formatter never
      // fires (values right, no formats, and `3:45 PM` lands on 1899-12-30). Our line split is
      // CRLF-safe, so the same patterns are recognised either way — the deviation is asserted in
      // the unit mirror (`task112-excel-clipboard.test.ts`), here the formats are compared with the
      // trial's own recognising payload.
      expect(b, 'ours re-types the clipboard exactly like the trial').toEqual(
        a,
      );
      expect(
        a.map((line) => [line[0].value, line[0].format]),
        'the trial reference table (measured)',
      ).toEqual([
        [1234, '#,##0'],
        [1234.5, '#,##0.00'],
        [0.125, '0.00%'],
        [9876.54, '$#,##0.00;[Red]($#,##0.00)'],
        [-1234.56, '#,##0.00'],
        [100000, '0.00E+00'],
        [45657, 'M/d/yyyy'],
        [45657.65625, 'M/d/yyyy h:mm'],
        [0.65625, 'h:mm tt'],
        [46300, 'd-mmm'],
        [42, null],
        [123, null],
        ['1.234,56', null],
        ['red', null],
      ]);
    } finally {
      await official.close();
      await ours.close();
    }
  });

  test('Ctrl+C puts Excel-shaped data on the clipboard and the other side can paste it', async ({
    browser,
  }) => {
    const official = await winPage(browser, 'official');
    const ours = await winPage(browser, 'ours');
    try {
      // Copy the contract block (A1:F5 with the shared `=SUM` totals) with a real Ctrl+C.
      await clickCell(official, 0, 0);
      await official.keyboard.down('Shift');
      await clickCell(official, 4, 5);
      await official.keyboard.up('Shift');
      await official.keyboard.press('Control+c');
      await official.waitForTimeout(400);
      const fromTrial = await readClipboard(official);
      expect(
        fromTrial.types,
        'the trial offers text/plain and text/html',
      ).toEqual(expect.arrayContaining(['text/html', 'text/plain']));
      const trialLines = fromTrial.text
        .replace(/\r/g, '')
        .split('\n')
        .filter((line) => line !== '');
      expect(trialLines[0], 'tab separated values').toBe(
        'Region\tQ1\tQ2\tQ3\tQ4\tTotal',
      );
      expect(trialLines[1], 'a formula is copied as its value').toBe(
        'North\t120\t135\t150\t165\t570',
      );

      // ... and our side can paste that payload (values + the formats the trial wrote).
      await clickCell(ours, 8, 0);
      await ours.keyboard.press('Control+v');
      await ours.waitForTimeout(700);
      const pastedHere = await pasted(ours, 8, 0, 5, 6);
      expect(pastedHere[0][0].value).toBe('Region');
      expect(pastedHere[1][1].value, 'numbers survive the round trip').toBe(
        120,
      );
      expect(
        pastedHere[0][0].back,
        'the trial header fill comes over',
      ).toBeTruthy();

      // The other direction: our copy must be Excel-shaped for the trial too.
      await clickCell(ours, 0, 0);
      await ours.keyboard.down('Shift');
      await clickCell(ours, 4, 5);
      await ours.keyboard.up('Shift');
      await ours.keyboard.press('Control+c');
      await ours.waitForTimeout(400);
      const fromOurs = await readClipboard(ours);
      expect(
        fromOurs.types,
        'we offer text/plain and text/html as well',
      ).toEqual(expect.arrayContaining(['text/html', 'text/plain']));
      expect(
        fromOurs.text
          .replace(/\r/g, '')
          .split('\n')
          .filter((line) => line !== ''),
        'the same tab-separated values as the trial',
      ).toEqual(trialLines);
      expect(
        fromOurs.html,
        'our HTML carries the cell styles, like the trial does',
      ).toMatch(/font: (bold )?\d+(\.\d+)?pt/);
      expect(
        fromOurs.html.match(/<td/g)?.length,
        'one cell per grid position',
      ).toBe(30);

      await clickCell(official, 16, 0);
      await official.keyboard.press('Control+v');
      await official.waitForTimeout(700);
      const pastedThere = await pasted(official, 16, 0, 5, 6);
      expect(pastedThere[0][0].value).toBe('Region');
      expect(pastedThere[1][1].value, 'the trial reads our TSV/HTML').toBe(120);
    } finally {
      await official.close();
      await ours.close();
    }
  });
});
