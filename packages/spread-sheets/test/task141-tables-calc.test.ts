/**
 * TASK 141 (performance regression check): editing a cell that belongs to a TABLE (the fixture
 * edits the `TabListino` header cell `Elenco!B1`, which TASK 132 renames through the table) used
 * to run `CalcEngine.tablesChanged()` -> a FULL dependency-graph rebuild + recalculation: a scan
 * of every stored cell of every sheet. On the 50k-row Italian workbook that turned the
 * parameter-cell recalc measured at 98 ms in TASK 119 into ~500 ms (`.probe/t141/p-recalc.cpuprofile`
 * shows `setValue -> _tablesChanged -> rebuildFormulas -> _storedCells/entries`).
 * `tablesChanged()` now skips the rebuild when no registered formula text contains '[' — the only
 * way a formula can depend on a table definition is a structured reference. These tests pin both
 * sides: plain dependents recalculate incrementally (fast), structured references stay correct
 * and keep the rebuild path.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const SS = GC.Spread.Sheets;

describe('tablesChanged keeps structured references correct (TASK 141)', () => {
  it('recalculates a Table[Column] reference after the table data changes', () => {
    const wb = new SS.Workbook();
    const sheet = wb.getActiveSheet();
    sheet.setArray(0, 0, [
      ['Price', 'Note'],
      [10, 'a'],
      [20, 'b'],
      [30, 'c'],
    ]);
    sheet.tables.add(
      'Tbl',
      0,
      0,
      4,
      2,
      (SS.Tables.TableStyle as unknown as Record<string, unknown>)
        .medium2 as never,
    );
    sheet.setFormula(5, 0, '=SUM(Tbl[Price])');
    wb.calculate();
    expect(sheet.getValue(5, 0)).toBe(60);
    sheet.setValue(2, 0, 25); // a data row of the table
    wb.calculate();
    expect(sheet.getValue(5, 0)).toBe(10 + 25 + 30);
    wb.destroy();
  });

  it('keeps a structured reference alive across a header rename (bracket formulas keep the rebuild)', () => {
    const wb = new SS.Workbook();
    const sheet = wb.getActiveSheet();
    sheet.setArray(0, 0, [
      ['Price', 'Note'],
      [10, 'a'],
      [20, 'b'],
    ]);
    sheet.tables.add(
      'Tbl',
      0,
      0,
      3,
      2,
      (SS.Tables.TableStyle as unknown as Record<string, unknown>)
        .medium2 as never,
    );
    sheet.setFormula(5, 0, '=SUM(Tbl[Price])');
    sheet.setFormula(5, 1, '=SUM(Tbl[Note])');
    wb.calculate();
    expect(sheet.getValue(5, 0)).toBe(30);
    expect(sheet.getValue(5, 1)).toBe(0); // a text column sums to 0 like the trial
    sheet.setValue(0, 1, 'Memo'); // header rename through the table-bound write path
    wb.calculate();
    expect(String(sheet.getFormula(5, 1))).toBe('SUM(Tbl[Note])');
    const after = sheet.getValue(5, 1) as { error?: string } | null; // the stale column name no longer resolves (measured TASK 141)
    expect(String(after && after.error ? after.error : after)).toBe('#REF!');
    sheet.setFormula(6, 1, '=SUM(Tbl[Memo])');
    wb.calculate();
    expect(sheet.getValue(6, 1)).toBe(0); // the renamed column resolves after tablesChanged ran
    wb.destroy();
  });

  it('a table-header edit with plain (non-structured) dependents recalculates incrementally', () => {
    const wb = new SS.Workbook();
    const big = wb.getActiveSheet();
    big.name('Big');
    big.setRowCount(50005);
    wb.suspendPaint();
    for (let r = 0; r < 50000; r++) big.setValue(r, 0, r);
    wb.resumePaint();
    wb.addSheet(1, new SS.Worksheet('Elenco2'));
    const el = wb.getSheet(1);
    el.setArray(0, 0, [
      ['Codice', 1],
      ['A', 2],
      ['B', 3],
    ]);
    el.tables.add(
      'TabListino',
      0,
      0,
      3,
      2,
      (SS.Tables.TableStyle as unknown as Record<string, unknown>)
        .medium2 as never,
    );
    // the dependent is registered with both sheets present (the import order of the real workbook)
    big.setFormula(0, 1, '=SUM(Big!A1:A50000)+Elenco2!$B$1');
    wb.calculate();
    expect(big.getValue(0, 1)).toBe((50000 * 49999) / 2 + 1);
    const times: number[] = [];
    for (let v = 2; v <= 6; v++) {
      const t0 = performance.now();
      el.setValue(0, 1, v); // write into the table header cell (TASK 132 rename path)
      times.push(performance.now() - t0);
      expect(String(el.getValue(0, 1))).toBe(String(v)); // the header write carries the value like the trial
      expect(Number(big.getValue(0, 1))).toBe((50000 * 49999) / 2 + v); // the incremental flush reached the dependent
    }
    const median = times.slice().sort((a, b) => a - b)[2];
    // Generous but discriminating: the fix is ONE re-evaluated SUM (~2-6 ms measured on this
    // shape); the pre-fix path additionally cleared + reindexed the whole graph and rescanned
    // every stored cell of the 50k-row sheet (~40-90 ms here, 98 -> 441 ms on the page fixture,
    // `.probe/t141/p-recalc.cpuprofile`).
    expect(median).toBeLessThan(60);
    wb.destroy();
  });
});
