/**
 * TASK 124 (text family): function parity pinned as unit tests (written in TASK 126).
 *
 * Every expectation below is the official SpreadJS 19.2.5 trial's own answer, measured
 * black-box through the public API against the same sheet grid and recorded in the
 * TASK 124 battery records `.probe/t124/battery-official-en.json` (cases
 * `cases-en.json`, initial diff list `diff-en.json`; the fixes were verified by the
 * re-run recorded in `remaining-diffs.json`). Values are inlined here; the tests do
 * not read the probe files.
 *
 * Grid (identical to the battery): A1:A3 = 1,2,3; B1:C3 = 4|abc / 5|null / TRUE|0;
 * D1 = formula `=1/0` (#DIV/0!).
 */
import { expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

type Rec = { t: string; v?: unknown };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function norm(v: any): Rec {
  if (v === null || v === undefined) return { t: 'empty' };
  if (v instanceof Date) return { t: 'date', v: v.toISOString() };
  const ty = typeof v;
  if (ty === 'number')
    return Number.isFinite(v) ? { t: 'num', v } : { t: 'numinf', v: String(v) };
  if (ty === 'boolean') return { t: 'bool', v };
  if (ty === 'string')
    return /^#/.test(v) ? { t: 'err', v } : { t: 'str', v: v.slice(0, 80) };
  if (Array.isArray(v)) return { t: 'arr', v: v.slice(0, 12).map(norm) };
  const s = String(v);
  if (s.startsWith('#')) return { t: 'err', v: s };
  return { t: 'obj' };
}

function eqv(a: Rec, b: Rec): boolean {
  if (a.t === 'obj' || b.t === 'obj') return a.t === b.t;
  if (a.t !== b.t) return false;
  if (a.t === 'num' && b.t === 'num') {
    const x = a.v as number;
    const y = b.v as number;
    return Math.abs(x - y) <= 1e-9 * Math.max(1, Math.abs(x), Math.abs(y));
  }
  if (a.t === 'arr') {
    const av = a.v as Rec[];
    const bv = b.v as Rec[];
    return av.length === bv.length && av.every((x, i) => eqv(x, bv[i]!));
  }
  if (a.t === 'date' && b.t === 'date') {
    // the trial's Date answers are local-midnight instants; compare calendar days
    const n = (s: string) => {
      const d = new Date(s);
      return new Date(d.getFullYear(), d.getMonth(), d.getDate()).toISOString();
    };
    return n(String(a.v)) === n(String(b.v));
  }
  return JSON.stringify(a) === JSON.stringify(b);
}

const CASES: { id: string; formula: string; expect: Rec }[] = [
  {
    id: 'ARRAYTOTEXT#0',
    formula: 'ARRAYTOTEXT(1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'ARRAYTOTEXT#1',
    formula: 'ARRAYTOTEXT("foo","bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'ARRAYTOTEXT#2',
    formula: 'ARRAYTOTEXT(A1:A3,1)',
    expect: { t: 'str', v: '{1;2;3}' },
  },
  {
    id: 'ARRAYTOTEXT#3',
    formula: 'ARRAYTOTEXT(B1:C3,1)',
    expect: { t: 'str', v: '{4,"abc";"5",;TRUE,0}' },
  },
  {
    id: 'ARRAYTOTEXT#5',
    formula: 'ARRAYTOTEXT(0,-1)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  { id: 'ASC#5', formula: 'ASC(0)', expect: { t: 'str', v: '' } },
  { id: 'DBCS#4', formula: 'DBCS(D1)', expect: { t: 'err', v: '#DIV/0!' } },
  { id: 'DBCS#5', formula: 'DBCS(0)', expect: { t: 'str', v: '' } },
  { id: 'DOLLAR#5', formula: 'DOLLAR(0,-1)', expect: { t: 'str', v: '$0' } },
  {
    id: 'ENCODEURL#0',
    formula: 'ENCODEURL()',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'FORMULATEXT#2',
    formula: 'FORMULATEXT(A1:A3)',
    expect: { t: 'err', v: '#N/A' },
  },
  {
    id: 'FORMULATEXT#3',
    formula: 'FORMULATEXT(B1:C3)',
    expect: { t: 'err', v: '#N/A' },
  },
  { id: 'HYPERLINK#0', formula: 'HYPERLINK(1,2)', expect: { t: 'num', v: 2 } },
  {
    id: 'HYPERLINK#2',
    formula: 'HYPERLINK(A1:A3,1)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'HYPERLINK#3',
    formula: 'HYPERLINK(B1:C3,1)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'HYPERLINK#4',
    formula: 'HYPERLINK(D1,1)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'HYPERLINK#5',
    formula: 'HYPERLINK(0,-1)',
    expect: { t: 'num', v: -1 },
  },
  { id: 'N#2', formula: 'N(A1:A3)', expect: { t: 'num', v: 1 } },
  { id: 'N#3', formula: 'N(B1:C3)', expect: { t: 'num', v: 4 } },
  {
    id: 'TEXTAFTER#0',
    formula: 'TEXTAFTER(1,2,3)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'TEXTAFTER#1',
    formula: 'TEXTAFTER(1,2,3,4,5,6)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'TEXTBEFORE#0',
    formula: 'TEXTBEFORE(1,2,3)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'TEXTBEFORE#1',
    formula: 'TEXTBEFORE(1,2,3,4,5,6)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'TEXTJOIN#2',
    formula: 'TEXTJOIN(A1:A3,1,2)',
    expect: { t: 'str', v: '2' },
  },
  {
    id: 'TEXTJOIN#3',
    formula: 'TEXTJOIN(B1:C3,1,2)',
    expect: { t: 'str', v: '2' },
  },
  {
    id: 'VALUETOTEXT#0',
    formula: 'VALUETOTEXT(1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'VALUETOTEXT#1',
    formula: 'VALUETOTEXT("foo","bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'VALUETOTEXT#2',
    formula: 'VALUETOTEXT(A1:A3,1)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'VALUETOTEXT#3',
    formula: 'VALUETOTEXT(B1:C3,1)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'VALUETOTEXT#5',
    formula: 'VALUETOTEXT(0,-1)',
    expect: { t: 'err', v: '#VALUE!' },
  },
];

const wb = new GC.Spread.Sheets.Workbook();
const sh = wb.getActiveSheet();
sh.setRowCount(1000);
sh.setColumnCount(30);
sh.setFormula(0, 3, '=1/0'); // D1 = #DIV/0!
sh.setValue(0, 0, 1);
sh.setValue(1, 0, 2);
sh.setValue(2, 0, 3);
sh.setValue(0, 1, 4);
sh.setValue(1, 1, '5');
sh.setValue(2, 1, true);
sh.setValue(0, 2, 'abc');
sh.setValue(1, 2, null);
sh.setValue(2, 2, 0);

for (const c of CASES) {
  it(`${c.id}: ${c.formula}`, () => {
    const row = 100 + CASES.indexOf(c);
    sh.setFormula(row, 14, '=' + c.formula);
    wb.calculate();
    let got: Rec;
    try {
      got = norm(sh.getValue(row, 14));
    } catch {
      got = { t: 'throw' };
    }
    if (!eqv(got, c.expect)) {
      expect(got).toEqual(c.expect);
    }
  });
}
