// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 159 — what the Name Box accepts, measured on the 19.2.5 trial with real typing
 * (apps/designer-compare `?side=official`, batteries `.probe/f159/nb7.mjs` + `nb8.mjs`; sheet NB 200x20 and NB2).
 * Every row is "typed text -> sheet, selections, active cell" exactly as the trial answered; `null` = the trial
 * shows the "You must enter a valid reference..." alert.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { commitDesignerReference } from '../lib/designer-state.ts';

function setup(): { d: any; wb: any } {
  const wb = new GC.Spread.Sheets.Workbook(undefined, { sheetCount: 2 });
  wb.getSheet(0).name('NB');
  wb.getSheet(1).name('NB2');
  const d: any = {
    gc: GC,
    getWorkbook: () => wb,
    invalidate: () => undefined,
    setNameBoxSelection: () => undefined,
  };
  return { d, wb };
}

function run(text: string): { sheet: string; sel: string; act: string } | null {
  const { d, wb } = setup();
  const sheet = wb.getSheet(0);
  sheet.setSelection(7, 5, 1, 1);
  sheet.setActiveCell(7, 5);
  if (!commitDesignerReference(d, text)) return null;
  const active = wb.getActiveSheet();
  return {
    sheet: active.name(),
    sel: active
      .getSelections()
      .map((r: any) => `${r.row},${r.col},${r.rowCount},${r.colCount}`)
      .join('|'),
    act: `${active.getActiveRowIndex()},${active.getActiveColumnIndex()}`,
  };
}

const TRIAL: [string, string, string, string][] = [
  // typed, sheet, selections, active cell
  ['B2:C3', 'NB', '1,1,2,2', '1,1'],
  ['$B$2:$C$3', 'NB', '1,1,2,2', '1,1'],
  ['B2:$C3', 'NB', '1,1,2,2', '1,1'],
  ['C3:B2', 'NB', '1,1,2,2', '1,1'],
  ['B2:B2', 'NB', '1,1,1,1', '1,1'],
  ['2:3', 'NB', '1,-1,2,-1', '1,0'],
  ['4:4', 'NB', '3,-1,1,-1', '3,0'],
  ['5:3', 'NB', '2,-1,3,-1', '2,0'],
  ['$2:$3', 'NB', '1,-1,2,-1', '1,0'],
  ['B:C', 'NB', '-1,1,-1,2', '0,1'],
  ['C:A', 'NB', '-1,0,-1,3', '0,0'],
  ['a:b', 'NB', '-1,0,-1,2', '0,0'],
  ['$B:$C', 'NB', '-1,1,-1,2', '0,1'],
  ['1:200', 'NB', '0,-1,200,-1', '0,0'],
  ['2:1048576', 'NB', '1,-1,1048575,-1', '1,0'],
  ['B:XFD', 'NB', '-1,1,-1,16383', '0,1'],
  ['1:1048576', 'NB', '-1,-1,-1,-1', '0,0'],
  ['A:XFD', 'NB', '-1,-1,-1,-1', '0,0'],
  ['A1:XFD1', 'NB', '0,-1,1,-1', '0,0'],
  ['A1:A1048576', 'NB', '-1,0,-1,1', '0,0'],
  ['A1:B2,D4', 'NB', '0,0,2,2|3,3,1,1', '0,0'],
  ['A1,B2', 'NB', '0,0,1,1|1,1,1,1', '0,0'],
  ['A1, B2', 'NB', '0,0,1,1|1,1,1,1', '0,0'],
  ['A1:B2:C3', 'NB', '0,0,2,2|2,2,1,1', '0,0'],
  ['B2:C3:D4:E5', 'NB', '1,1,2,2|3,3,2,2', '1,1'],
  ['2:2,4:4', 'NB', '1,-1,1,-1|3,-1,1,-1', '1,0'],
  ['A:A,C:C', 'NB', '-1,0,-1,1|-1,2,-1,1', '0,0'],
  ['2:2,B:B', 'NB', '1,-1,1,-1|-1,1,-1,1', '1,0'],
  ['B2:', 'NB', '1,1,1,1', '1,1'],
  [':B2', 'NB', '1,1,1,1', '1,1'],
  ["'NB2'!B2", 'NB2', '1,1,1,1', '1,1'],
  ['nb2!b2', 'NB2', '1,1,1,1', '1,1'],
  ['NB2!B2:C3', 'NB2', '1,1,2,2', '1,1'],
  ['NB2!2:3', 'NB2', '1,-1,2,-1', '1,0'],
  ['NB2!B:C', 'NB2', '-1,1,-1,2', '0,1'],
];

describe('TASK 159 name box entry grammar (trial parity)', () => {
  for (const [typed, sheet, sel, act] of TRIAL) {
    it(`"${typed}" selects ${sel} on ${sheet}`, () => {
      expect(run(typed)).toEqual({ sheet, sel, act });
    });
  }

  it('shows the invalid-reference alert (commit returns false) for what the trial rejects', () => {
    for (const typed of [
      ' b5 ',
      'a1:b2 ',
      '=B2',
      'A1 B2',
      'NB2!A1:B2,C3',
      ',A1',
      'A1,',
      'Sheet99!A1',
      '0:3',
      '1:1048577',
      'R3C3',
      'A1048577',
      'foo bar',
    ]) {
      expect(run(typed), JSON.stringify(typed)).toBeNull();
    }
  });

  it('an empty entry is a silent no-op; a column past XFD is a legal NAME (defined, no alert)', () => {
    const { d, wb } = setup();
    wb.getSheet(0).setSelection(7, 5, 1, 1);
    expect(commitDesignerReference(d, '')).toBe(true);
    expect(
      wb
        .getActiveSheet()
        .getSelections()
        .map((r: any) => `${r.row},${r.col},${r.rowCount},${r.colCount}`),
    ).toEqual(['7,5,1,1']);
    expect(commitDesignerReference(d, 'XFE1')).toBe(true);
    expect((wb.getCustomNames() as any[]).map((n) => n.getName())).toContain(
      'XFE1',
    );
    expect(
      wb
        .getActiveSheet()
        .getSelections()
        .map((r: any) => `${r.row},${r.col},${r.rowCount},${r.colCount}`),
    ).toEqual(['7,5,1,1']);
  });
});
