// @vitest-environment jsdom
/*
 * TASK 106 — navigation, paired against the official designer-compare battery (`?side=official`,
 * 2026-11-23: window heights 560/700/800/1000, frozen panes 1/5/10 rows, Shift variants).
 * Rules the trial shows and our product now follows:
 *  - PageDown/PageUp jump a WHOLE page — the rows that fully fit in the scrolling viewport (27 at
 *    551 px of row area with 20 px rows, 15 at 311 px, 22 at 451 px, 37 at 751 px) — AND scroll
 *    the viewport by the same rows, so the active cell keeps its position on screen. Ours used
 *    `view.rows.length - 2` (one row short) and only scrolled the new cell into view.
 *  - With frozen rows the trial still pages by (unfrozen page - 1) rows: 26 for 1, 5 and 10 rows.
 *  - A page that does not fully fit at the sheet edge moves nothing: PageDown from row 189/199 of
 *    a 200-row sheet, and PageUp from row 10 with the viewport at the top, are no-ops.
 *  - Shift+PageDown grows the block by one page (rows 10..37 for a 27-row page).
 *  - The Ctrl+End KEY lands on the last cell of the USED RANGE (A1 on a never-used sheet, [29,7]
 *    with data through row 29 / column 7). `commandManager().execute({cmd:'navigationLast'})`
 *    keeps the sheet's last row/column (row 199) and Shift+Ctrl+End extends to the sheet end.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

const { Workbook } = GC.Spread.Sheets;

stubCanvas2d();
const proto = Element.prototype as unknown as Record<string, unknown>;
proto.setPointerCapture ??= () => {};
proto.releasePointerCapture ??= () => {};
proto.hasPointerCapture ??= () => false;

function host(rows = 200, cols = 20) {
  document.body.innerHTML = '<div id="sheet"></div>';
  const element = document.getElementById('sheet')!;
  Object.defineProperties(element, {
    clientWidth: { configurable: true, value: 600 },
    clientHeight: { configurable: true, value: 400 },
  });
  const workbook = new Workbook(element);
  const sheet = workbook.getSheet(0);
  sheet.setRowCount(rows);
  sheet.setColumnCount(cols);
  const view = workbook._renderer()!;
  Object.defineProperties(view.root, {
    clientWidth: { configurable: true, value: 600 },
    clientHeight: { configurable: true, value: 400 },
  });
  view.layout();
  view.computeSlots();
  return { workbook, sheet, view };
}
type View = ReturnType<typeof host>;

function key(
  h: View,
  k: string,
  opts: { shiftKey?: boolean; ctrlKey?: boolean } = {},
): void {
  const codes: Record<string, number> = {
    PageDown: 34,
    PageUp: 33,
    End: 35,
    Home: 36,
  };
  const code = codes[k] ?? k.charCodeAt(0);
  h.view.root.focus();
  for (const type of ['keydown', 'keyup']) {
    const event = new KeyboardEvent(type, {
      bubbles: true,
      cancelable: true,
      key: k,
      code: k,
      shiftKey: !!opts.shiftKey,
      ctrlKey: !!opts.ctrlKey,
    });
    Object.defineProperty(event, 'keyCode', { get: () => code });
    Object.defineProperty(event, 'which', { get: () => code });
    h.view.root.dispatchEvent(event);
  }
}
const place = (h: View, row: number, col = 0): void => {
  h.view.showCell(0, 0, 0, 3);
  h.sheet.setActiveCell(row, col);
  h.sheet.setSelection(row, col, 1, 1);
};
const top = (h: View): number => h.sheet.getViewportTopRow(1);

/** The trial's page size at this viewport (TASK 138 re-re-measurement, `.probe/t138/probe5.cjs`,
 * 2026-11-29: 27 at 551 px of row area with 20 px rows, and the page NEVER swallows the partially
 * visible row — the round-1 "ceil" reading was a hidden row in the page span, which the trial
 * counts in INDICES: with row 14 hidden it pages 28 from top 0 and 27 from top 20). With frozen
 * rows the trial pages by (rows that fully fit - 1): 26 for 1/5/10 frozen rows at 551 px. */
function trialPage(h: View): number {
  const rowHeight = h.sheet.getRowHeight(0) ?? 19;
  const frozen = h.sheet.frozenRowCount();
  const pane =
    (h.view.viewHeight - h.view.headerHeight) / h.view.zoom -
    rowHeight * frozen;
  const full = Math.floor(pane / rowHeight);
  return frozen > 0 ? full + frozen - 1 : full;
}

describe('PageUp/PageDown scroll a whole page (official)', () => {
  it('PageDown jumps the full page and the viewport follows it', () => {
    const h = host();
    const page = trialPage(h);
    expect(page).toBeGreaterThan(1);
    place(h, 0);
    key(h, 'PageDown');
    expect([h.sheet.getActiveRowIndex(), top(h)]).toEqual([page, page]);
    key(h, 'PageDown');
    expect([h.sheet.getActiveRowIndex(), top(h)]).toEqual([page * 2, page * 2]);
    key(h, 'PageUp');
    expect([h.sheet.getActiveRowIndex(), top(h)]).toEqual([page, page]);
  });

  it('keeps the on-screen offset when the page starts mid-viewport', () => {
    const h = host();
    const page = trialPage(h);
    place(h, 5);
    key(h, 'PageDown');
    expect([h.sheet.getActiveRowIndex(), top(h)]).toEqual([5 + page, page]);
  });

  it('stops at the last whole page — the trial never reaches the last row by paging', () => {
    const h = host();
    const page = trialPage(h);
    place(h, 0);
    for (let i = 0; i < 12; i++) key(h, 'PageDown');
    const last = Math.floor(199 / page) * page; // 200 rows, 27-page trial: row 189; further presses do nothing
    expect([h.sheet.getActiveRowIndex(), top(h)]).toEqual([last, last]);
    key(h, 'PageDown');
    expect([h.sheet.getActiveRowIndex(), top(h)]).toEqual([last, last]);
  });

  it('PageUp from a row above the page size does nothing', () => {
    const h = host();
    const page = trialPage(h);
    place(h, page - 1);
    key(h, 'PageUp');
    expect([h.sheet.getActiveRowIndex(), top(h)]).toEqual([page - 1, 0]);
    place(h, page);
    key(h, 'PageUp');
    expect([h.sheet.getActiveRowIndex(), top(h)]).toEqual([0, 0]);
  });

  it('Shift+PageDown grows the block by one page and scrolls', () => {
    const h = host();
    const page = trialPage(h);
    place(h, 10);
    key(h, 'PageDown', { shiftKey: true });
    const [range] = h.sheet.getSelections();
    expect([range.row, range.col, range.rowCount, range.colCount]).toEqual([
      10,
      0,
      page + 1,
      1,
    ]);
    expect([
      h.sheet.getActiveRowIndex(),
      h.sheet.getActiveColumnIndex(),
    ]).toEqual([10, 0]);
    expect(top(h)).toBe(page);
  });

  it('with frozen rows the page is one shorter than the unfrozen sheet page (trial: 26 for 1/5/10)', () => {
    const h = host();
    // TASK 138 re-measurement: the UNFROZEN page grew to ceil(rows that fit) (28 at 551 px),
    // while the trial's frozen-pane page stays floor(scrollable rows) + frozen - 1 (26 at 551 px
    // with 2/5/10 frozen rows) — the partial row is only counted when nothing is frozen.
    const rowHeight = h.sheet.getRowHeight(0) ?? 19;
    for (const frozen of [1, 5, 10]) {
      h.sheet.frozenRowCount(frozen, 50);
      h.view.layout();
      h.view.computeSlots();
      place(h, 50);
      h.view.showCell(50, 0, 0, 3);
      key(h, 'PageDown');
      const frozenPage =
        Math.floor(
          ((h.view.viewHeight - h.view.headerHeight) / h.view.zoom -
            rowHeight * frozen) /
            rowHeight,
        ) +
        frozen -
        1;
      expect([frozen, h.sheet.getActiveRowIndex() - 50, top(h)]).toEqual([
        frozen,
        frozenPage,
        50 + frozenPage,
      ]);
    }
  });
});

describe('Ctrl+End goes to the used range; navigationLast keeps the sheet end (official)', () => {
  it('the Ctrl+End key lands on the last used cell', () => {
    const h = host();
    for (let r = 0; r < 30; r++) h.sheet.setValue(r, 0, r);
    h.sheet.setValue(12, 7, 'x');
    place(h, 2, 2);
    key(h, 'End', { ctrlKey: true });
    expect([
      h.sheet.getActiveRowIndex(),
      h.sheet.getActiveColumnIndex(),
    ]).toEqual([29, 7]);
  });

  it('lands on A1 on a sheet that never had content', () => {
    const h = host();
    place(h, 5, 1);
    key(h, 'End', { ctrlKey: true });
    expect([
      h.sheet.getActiveRowIndex(),
      h.sheet.getActiveColumnIndex(),
    ]).toEqual([0, 0]);
  });

  it('commandManager navigationLast still goes to the sheet last row/column', () => {
    const h = host();
    for (let r = 0; r < 30; r++) h.sheet.setValue(r, 0, r);
    place(h, 2, 2);
    h.workbook
      .commandManager()
      .execute({ cmd: 'navigationLast', sheetName: h.sheet.name() });
    expect([
      h.sheet.getActiveRowIndex(),
      h.sheet.getActiveColumnIndex(),
    ]).toEqual([199, 19]);
  });

  it('Shift+Ctrl+End extends the selection to the sheet end', () => {
    const h = host();
    for (let r = 0; r < 30; r++) h.sheet.setValue(r, 0, r);
    place(h, 0);
    key(h, 'End', { ctrlKey: true, shiftKey: true });
    const [range] = h.sheet.getSelections();
    expect([range.row, range.col, range.rowCount, range.colCount]).toEqual([
      0, 0, 200, 20,
    ]);
  });
});
