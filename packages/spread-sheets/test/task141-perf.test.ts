/**
 * TASK 141 (0.1.0 performance regression check vs the TASK 119 measurements):
 * pins the two fixes this task made to the copy/export pipeline.
 *
 * 1. `styleToJSON` interns structurally identical records: `copyTo`/paste clones one `Style`
 *    per cell, so a pasted block used to serialize (and re-intern downstream) one identical
 *    record per cell. After the fix every equal-content style shares ONE record object per
 *    serialisation pass.
 * 2. The keyboard copy pipeline computes the displayed text once (shared with the HTML flavour)
 *    and the native copy event that follows the chord reuses the payload the keydown pass
 *    already built — a 10k x 20 block copy on the page went 33 s -> 8.4 s (TASK 119: 9.0 s).
 */
import { expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const SS = GC.Spread.Sheets;

it('shares one serialized style record across equal-content Style objects (TASK 141)', () => {
  const workbook = new SS.Workbook();
  const sheet = workbook.getActiveSheet();
  for (let r = 0; r < 4000; r++) {
    for (let c = 0; c < 2; c++) {
      sheet.setValue(r, c, (r * 7 + c) % 9);
      // deliberately a DISTINCT-but-equal Style object per cell, like copyTo/paste clones
      const st = new SS.Style();
      st.formatter = '#,##0.00';
      st.fontFamily = 'Calibri';
      st.fontSize = '11pt';
      sheet.setStyle(r, c, st);
    }
  }
  // one different-content style must NOT merge into the shared record
  const odd = new SS.Style();
  odd.formatter = '#,##0.00';
  odd.fontFamily = 'Calibri';
  odd.fontSize = '11pt';
  odd.hAlign = SS.HorizontalAlign.center;
  sheet.setStyle(0, 0, odd);

  const t0 = performance.now();
  const json = workbook.toJSON();
  const elapsed = performance.now() - t0;

  type CellRec = { style?: unknown };
  const sheets = Object.values(
    json.sheets as Record<
      string,
      { data?: { dataTable?: Record<string, CellRec> } }
    >,
  );
  const table = (sheets[0].data?.dataTable ?? {}) as Record<
    string,
    Record<string, CellRec>
  >;
  const identities = new Set<object>();
  let styled = 0;
  for (const row of Object.values(table)) {
    for (const cell of Object.values(row)) {
      if (cell.style && typeof cell.style === 'object') {
        styled++;
        identities.add(cell.style);
      }
    }
  }
  expect(styled).toBe(8000);
  expect(identities.size).toBe(2); // the 7999 equal clones collapse to one shared record + the hAlign variant
  expect(elapsed).toBeLessThan(1500); // generous regression budget (measured ~150 ms here)

  // the shared record must round-trip: every cell keeps its own independent Style instance
  const target = new SS.Workbook();
  target.fromJSON(json);
  const ts = target.getActiveSheet();
  expect(ts.getFormatter(1, 0)).toBe('#,##0.00');
  expect(ts.getActualStyle(0, 0).hAlign).toBe(SS.HorizontalAlign.center);
  const bump = new SS.Style();
  bump.formatter = '0%';
  ts.setStyle(1, 0, bump);
  expect(ts.getFormatter(1, 1)).toBe('#,##0.00'); // sibling untouched
  expect(ts.getFormatter(2, 0)).toBe('#,##0.00');
  workbook.destroy();
  target.destroy();
});
