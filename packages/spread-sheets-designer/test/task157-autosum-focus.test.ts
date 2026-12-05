// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 157 item 4 — AutoSum through the real Designer command layer (task139 mount pattern),
 * measured on the 19.2.5 trial (`.probe/t157/k25-autosum.mjs`, `k26-autosum-block.mjs`,
 * `k29-autosum-live.mjs`, `k13-altsum.mjs`):
 *  - a single EMPTY selected cell: the ribbon command does NOT write the formula — it opens the
 *    cell editor with the TITLE-cased function typed in (`=Sum(B1:B12)`, `=Average`, `=Max`,
 *    `=Min`); the cell stays empty until Enter, which commits the canonical upper-case formula;
 *  - a filled block sums the columns in the row BELOW the block and never collapses the selection;
 *  - a non-empty single cell stays untouched.
 * (Focus after a ribbon click is verified live in `.probe/t157/k26-autosum-block.mjs`: the trial's
 * `document.activeElement` stays the core grid's sink, ours now matches through
 * `refocusGridAfterCommand`.)
 */
import { GC } from '@mescius/spread-sheets';
import { afterEach, describe, expect, it } from 'vitest';
import { Designer } from '../lib/main.ts';
import { stubCanvas2d } from './canvas-stub.js';

function mountDesigner(): { d: any; sheet: any; edits: string[] } {
  stubCanvas2d();
  (globalThis as any).ResizeObserver ??= class {
    observe(): void {}
    unobserve(): void {}
    disconnect(): void {}
  };
  const host = document.createElement('div');
  Object.defineProperties(host, {
    clientWidth: { configurable: true, value: 800 },
    clientHeight: { configurable: true, value: 500 },
  });
  document.body.appendChild(host);
  const d = new Designer(host) as any;
  const sheet = d.getWorkbook().getActiveSheet();
  for (let r = 0; r < 12; r++)
    for (let c = 0; c < 8; c++) sheet.setValue(r, c, r * 10 + c + 1);
  const edits: string[] = [];
  d.getWorkbook().bind(
    GC.Spread.Sheets.Events.EditChange,
    (_s: unknown, e: any) => edits.push(String(e.editingText ?? '')),
  );
  return { d, sheet, edits };
}

describe('TASK 157: ribbon AutoSum on a single empty cell types into the editor (trial)', () => {
  let d: any;
  afterEach(() => {
    d?.destroy?.();
    d = undefined;
    document.body.innerHTML = '';
  });

  it('Sum: the editor receives =Sum(B1:B12) and nothing is committed yet', () => {
    const mounted = mountDesigner();
    d = mounted.d;
    const { sheet, edits } = mounted;
    sheet.setSelection(12, 1, 1, 1); // B13, empty, under the numeric run B1:B12
    d.executeCommand('editingAutoSum');
    expect(sheet.isEditing()).toBe(true);
    expect(edits.at(-1)).toBe('=Sum(B1:B12)'); // trial bar/editor text (title case)
    expect(sheet.getValue(12, 1)).toBe(null);
    expect(sheet.getFormula(12, 1)).toBe(null);
    sheet.endEdit();
    expect(sheet.getFormula(12, 1)).toBe('SUM(B1:B12)'); // stored canonical upper case
    expect(sheet.getValue(12, 1)).toBe(684);
  });

  it('Average / Max / Min use the trial labels in the editor', () => {
    const mounted = mountDesigner();
    d = mounted.d;
    const cases: [string, string, string, number][] = [
      ['average', '=Average(B1:B12)', 'AVERAGE(B1:B12)', 57],
      ['max', '=Max(B1:B12)', 'MAX(B1:B12)', 112],
      ['min', '=Min(B1:B12)', 'MIN(B1:B12)', 2],
    ];
    for (const [name, typed, stored, value] of cases) {
      mounted.sheet.setSelection(12, 1, 1, 1);
      mounted.edits.length = 0;
      mounted.d.executeCommand(name);
      expect(mounted.edits.at(-1), name).toBe(typed);
      mounted.sheet.endEdit();
      expect(mounted.sheet.getFormula(12, 1), name).toBe(stored);
      expect(mounted.sheet.getValue(12, 1), name).toBe(value);
      mounted.d.executeCommand('clear');
    }
  });

  it('a NON-empty single cell stays untouched (no editor opens)', () => {
    const mounted = mountDesigner();
    d = mounted.d;
    const { sheet, edits } = mounted;
    sheet.setSelection(4, 1, 1, 1); // filled B5
    d.executeCommand('editingAutoSum');
    expect(sheet.isEditing()).toBe(false);
    expect(edits.length).toBe(0);
    expect(sheet.getValue(4, 1)).toBe(42);
    expect(sheet.getFormula(4, 1)).toBe(null);
  });

  it('a filled BLOCK sums the columns in the row below and keeps the selection', () => {
    const mounted = mountDesigner();
    d = mounted.d;
    const { sheet, edits } = mounted;
    sheet.setSelection(1, 1, 4, 2); // B2:C5 fully filled
    d.executeCommand('editingAutoSum');
    expect(sheet.isEditing()).toBe(false);
    expect(edits.length).toBe(0);
    expect(sheet.getFormula(5, 1)).toBe('SUM(B2:B5)'); // trial blockB2C5 (`.probe/t157/k29-autosum-live.mjs`)
    expect(sheet.getValue(5, 1)).toBe(108);
    expect(sheet.getFormula(5, 2)).toBe('SUM(C2:C5)');
    expect(sheet.getValue(5, 2)).toBe(112);
    expect(
      sheet
        .getSelections()
        .map((r: any) => [r.row, r.col, r.rowCount, r.colCount]),
    ).toEqual([[1, 1, 4, 2]]);
  });
});
