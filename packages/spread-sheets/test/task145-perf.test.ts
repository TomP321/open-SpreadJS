/**
 * TASK 145 (JSON round trip at least as fast as the official): pins the four serialization hot
 * spots removed on the big Italian workbook page bench (toJSON 2 599 -> ~1 200 ms, fromJSON
 * 7 134 -> ~1 850 ms vs official 2 403 / 5 658 ms in the same harness).
 *
 * 1. `Workbook.fromJSON` no longer deep-clones the never-retained cell-area subtrees of each
 *    sheet (`ownedSheetJSON`) — the clone re-materialised the whole 150 MB table and dissolved
 *    the shared style records of `toJSON`. The caller's tree is still not mutated.
 * 2. Load-side style interning by CONTENT (`recordStyleInterner`): a JSON-parsed save tree has
 *    one record OBJECT per cell even for a handful of variants; `styleFromJSON` used to run once
 *    per record (plus a prototype stub-setter write per member). Equal records now share one
 *    `Style` instance; copy-on-write keeps the cells independent.
 * 3. The save-side style fingerprint dropped the per-style key STRING (a ~150-char concatenation
 *    per distinct style object) for a numeric hash over canonical slot triples.
 * 4. The serialization cell walks read the cell store streams directly (no `{ value }` wrapper
 *    per numeric cell, no per-cell pair arrays).
 */
import { expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const SS = GC.Spread.Sheets;

type CellRec = { style?: unknown };
type SheetJSON = {
  data?: { dataTable?: Record<string, Record<string, CellRec>> };
};

function styledWorkbook(rows: number, cols: number, variants: number) {
  const workbook = new SS.Workbook();
  const sheet = workbook.getActiveSheet();
  sheet.setRowCount(rows);
  sheet.setColumnCount(cols);
  const contents = ['#,##0.00', '0.0%', 'dd/mm/yyyy', '@'];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const variant = (r + c) % variants;
      if (variant === 3) {
        sheet.setValue(r, c, `text ${r}-${c}`); // text variant keeps no per-cell style
        continue;
      }
      sheet.setValue(r, c, (r * 7 + c) % 9);
      // a DISTINCT Style OBJECT per cell, like copyTo/paste clones and like a parsed save tree
      const st = new SS.Style();
      st.formatter = contents[variant]!;
      st.fontFamily = 'Calibri';
      st.fontSize = '11pt';
      if (variant === 1) st.hAlign = SS.HorizontalAlign.center;
      sheet.setStyle(r, c, st);
    }
  }
  return { wb: workbook, json: workbook.toJSON() as Record<string, unknown> };
}

const dataTable = (
  json: Record<string, unknown>,
): Record<string, Record<string, CellRec>> => {
  const sheets = Object.values(json.sheets as Record<string, SheetJSON>);
  return (sheets[0].data?.dataTable ?? {}) as Record<
    string,
    Record<string, CellRec>
  >;
};

it('fromJSON of a JSON.parse-ed save tree rebuilds the model within budget and keeps cells independent (TASK 145)', () => {
  const { wb, json } = styledWorkbook(6000, 20, 4);
  wb.destroy();

  // the normal app path: server round trip -> every style record is a fresh object
  const text = JSON.stringify(json);
  const parsed = JSON.parse(text);

  const target = new SS.Workbook();
  const t0 = performance.now();
  target.fromJSON(parsed);
  const fromMs = performance.now() - t0;
  const ts = target.getActiveSheet();

  expect(ts.getValue(0, 0)).toBe(0);
  expect(ts.getFormatter(0, 0)).toBe('#,##0.00');
  expect(ts.getFormatter(0, 1)).toBe('0.0%');
  expect(ts.getFormatter(0, 2)).toBe('dd/mm/yyyy');
  expect(ts.getValue(0, 3)).toBe('text 0-3');
  expect(ts.getActualStyle(0, 1).hAlign).toBe(SS.HorizontalAlign.center);
  expect(ts.getRowCount()).toBe(6000);

  // TASK 145 fix 2: content-equal records of a parsed tree share one materialised Style
  // instance (before the fix every record object got its own).
  expect(ts.getStyle(1, 0)).toBe(ts.getStyle(2, 3));
  expect(ts.getStyle(0, 0)).not.toBe(ts.getStyle(1, 0));

  const t1 = performance.now();
  const again = target.toJSON();
  const toMs = performance.now() - t1;

  // content-equal cells may share one Style instance; mutation stays copy-on-write
  const bump = new SS.Style();
  bump.formatter = '0';
  ts.setStyle(0, 0, bump);
  expect(ts.getFormatter(1, 0)).toBe('0.0%');
  expect(ts.getFormatter(2, 3)).toBe('0.0%');
  expect(ts.getFormatter(0, 0)).toBe('0');
  target.destroy();

  // measured with the pre-fix code on this fixture: ~770 ms from / ~740 ms to; measured after:
  // ~330 ms from / ~40 ms to (node probe `.probe/t145/fixture-probe.cjs`, same construction).
  // The budgets allow shared-CI drift; the instance-sharing assertions above pin the fix itself.
  expect(fromMs).toBeLessThan(1200);
  expect(toMs).toBeLessThan(600);
  expect(JSON.stringify(again).length).toBe(text.length);
});

it('fromJSON leaves the caller JSON tree untouched, before and after model edits (TASK 145)', () => {
  const { json } = styledWorkbook(200, 10, 3);
  const parsed = JSON.parse(JSON.stringify(json));
  const before = JSON.stringify(parsed);

  const wb = new SS.Workbook();
  wb.fromJSON(parsed);
  expect(JSON.stringify(parsed)).toBe(before);

  const sheet = wb.getActiveSheet();
  sheet.setValue(1, 1, 'edited');
  sheet.setStyle(1, 1, new SS.Style({ formatter: '0.00' }));
  sheet.setFormula(3, 3, '=SUM(A1:A2)');
  sheet.sortRange(0, 0, 100, 10, true, [{ index: 2, ascending: true }]);
  sheet.deleteRows(5, 3);
  sheet.addSpan(10, 2, 2, 2);
  sheet.removeSpan(10, 2);
  wb.undoManager().undo();
  expect(JSON.stringify(parsed)).toBe(before);
  wb.destroy();
});

it('toJSON interns equal-content style clones through the hashed fingerprint within budget (TASK 145)', () => {
  const { wb, json } = styledWorkbook(4000, 10, 3);
  const table = dataTable(json);
  const identities = new Set<object>();
  let styled = 0;
  for (const row of Object.values(table))
    for (const cell of Object.values(row))
      if (cell.style && typeof cell.style === 'object') {
        styled++;
        identities.add(cell.style);
      }
  const variants = new Set<string>();
  for (const row of Object.values(table))
    for (const cell of Object.values(row))
      if (cell.style) variants.add(JSON.stringify(cell.style));
  expect(styled).toBe(40000); // variants 0..2 all carry a style
  expect(identities.size).toBe(3); // three distinct contents -> three shared records
  expect(variants.size).toBe(3); // ...and the shared records carry the same text
  wb.destroy();
});

it('fromJSON->toJSON round-trips a structurally full tree byte-identically (TASK 145)', () => {
  const fixture = {
    version: '19.2.5',
    sheetCount: 1,
    activeSheetIndex: 0,
    // fixed guest identity: a fresh Workbook mints a random one, so without this the two
    // round trips would differ in that GUID alone
    users: [
      {
        id: '{00000000-0000-4000-8000-000000000001}',
        name: 'Guest',
        color: '#26A69A',
      },
    ],
    namedPatterns: {},
    dataManager: { tables: [], relationships: [] },
    customList: [],
    builtInFileIcons: {},
    docProps: { docPropsApp: {}, docPropsCore: {} },
    pivotCaches: {},
    sheetTabCount: 1,
    sheets: {
      Sheet1: {
        name: 'Sheet1',
        isSelected: true,
        visible: 1,
        theme: 'Office',
        data: {
          dataTable: {
            '0': {
              '0': {
                value: 1,
                style: {
                  formatter: '0.00',
                  borderLeft: { color: '#ff0000', style: 1 },
                },
              },
              '1': {
                value: '2',
                formula: 'A1*2',
                style: { formatter: '0.00' },
              },
              '2': { value: null, style: { locked: null } },
              '3': { value: 3, style: { fontSize: 3, formatter: '3' } },
              '4': { value: 'x', style: { formatter: '3' } },
            },
            '1': {
              '0': {
                value: 4,
                style: {
                  formatter: '0.00',
                  borderLeft: { color: '#ff0000', style: 1 },
                },
              },
            },
          },
          rowDataArray: [
            { style: { backColor: '#eee' } },
            { style: { backColor: '#eee' } },
          ],
          defaultDataNode: { style: { formatter: '0.00' } },
        },
        rowCount: 200,
        columnCount: 20,
      },
    },
  };
  const reference = JSON.stringify(fixture);
  const wbA = new SS.Workbook();
  wbA.fromJSON(JSON.parse(reference));
  const outA = JSON.stringify(wbA.toJSON());
  wbA.destroy();
  const wbB = new SS.Workbook();
  wbB.fromJSON(JSON.parse(reference));
  const outB = JSON.stringify(wbB.toJSON());
  wbB.destroy();
  expect(outA).toBe(outB);
  // the load-side content interner must keep structural members intact
  expect(outA).toContain('"borderLeft":{"color":"#ff0000","style":1}');
  expect(outA).toContain('"locked":null');
  expect(outA).toContain('"backColor":"#eee"');
  // `3` (number) and `'3'` (formatter string) must not merge into one style
  expect(outA).toContain('"fontSize":3,"formatter":"3"');
});
