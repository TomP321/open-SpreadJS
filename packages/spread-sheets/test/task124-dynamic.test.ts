/**
 * TASK 124 (dynamic-array/table family): function parity pinned as unit tests (written in TASK 126).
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
    id: 'ANCHORARRAY#0',
    formula: 'ANCHORARRAY(1)',
    expect: { t: 'err', v: '#NAME?' },
  },
  {
    id: 'ANCHORARRAY#1',
    formula: 'ANCHORARRAY("foo")',
    expect: { t: 'err', v: '#NAME?' },
  },
  {
    id: 'ANCHORARRAY#2',
    formula: 'ANCHORARRAY(A1:A3)',
    expect: { t: 'err', v: '#NAME?' },
  },
  {
    id: 'ANCHORARRAY#3',
    formula: 'ANCHORARRAY(B1:C3)',
    expect: { t: 'err', v: '#NAME?' },
  },
  {
    id: 'ANCHORARRAY#4',
    formula: 'ANCHORARRAY(D1)',
    expect: { t: 'err', v: '#NAME?' },
  },
  {
    id: 'ANCHORARRAY#5',
    formula: 'ANCHORARRAY(0)',
    expect: { t: 'err', v: '#NAME?' },
  },
  {
    id: 'CALCULATE#4',
    formula: 'CALCULATE(D1,1)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'CHILDREN#4',
    formula: 'CHILDREN(D1,1)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  { id: 'LEVEL#0', formula: 'LEVEL()', expect: { t: 'err', v: '#VALUE!' } },
  {
    id: 'LEVELROWNUMBER#0',
    formula: 'LEVELROWNUMBER()',
    expect: { t: 'err', v: '#VALUE!' },
  },
  { id: 'OBJECT#0', formula: 'OBJECT(1,2,3)', expect: { t: 'err', v: '#N/A' } },
  { id: 'OBJECT#1', formula: 'OBJECT("foo","bar")', expect: { t: 'obj' } },
  {
    id: 'OBJECT#2',
    formula: 'OBJECT(A1:A3,1,2)',
    expect: { t: 'err', v: '#N/A' },
  },
  {
    id: 'OBJECT#3',
    formula: 'OBJECT(B1:C3,1,2)',
    expect: { t: 'err', v: '#N/A' },
  },
  {
    id: 'OBJECT#4',
    formula: 'OBJECT(D1,1,2)',
    expect: { t: 'err', v: '#N/A' },
  },
  {
    id: 'OBJECT#5',
    formula: 'OBJECT(0,-1,10000000000,0.5)',
    expect: { t: 'obj' },
  },
  {
    id: 'ONLYCHILDREN#4',
    formula: 'ONLYCHILDREN(D1)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  { id: 'ORDERASC#0', formula: 'ORDERASC(1)', expect: { t: 'obj' } },
  { id: 'ORDERASC#1', formula: 'ORDERASC("foo")', expect: { t: 'obj' } },
  { id: 'ORDERASC#2', formula: 'ORDERASC(A1:A3)', expect: { t: 'obj' } },
  { id: 'ORDERASC#3', formula: 'ORDERASC(B1:C3)', expect: { t: 'obj' } },
  { id: 'ORDERASC#4', formula: 'ORDERASC(D1)', expect: { t: 'obj' } },
  { id: 'ORDERASC#5', formula: 'ORDERASC(0)', expect: { t: 'obj' } },
  {
    id: 'ORDERBY#0',
    formula: 'ORDERBY(1,2,3)',
    expect: { t: 'arr', v: [{ t: 'obj' }, { t: 'obj' }, { t: 'obj' }] },
  },
  {
    id: 'ORDERBY#1',
    formula: 'ORDERBY("foo","bar")',
    expect: { t: 'arr', v: [{ t: 'obj' }, { t: 'obj' }] },
  },
  {
    id: 'ORDERBY#2',
    formula: 'ORDERBY(A1:A3,1,2)',
    expect: { t: 'arr', v: [{ t: 'obj' }, { t: 'obj' }, { t: 'obj' }] },
  },
  {
    id: 'ORDERBY#3',
    formula: 'ORDERBY(B1:C3,1,2)',
    expect: { t: 'arr', v: [{ t: 'obj' }, { t: 'obj' }, { t: 'obj' }] },
  },
  {
    id: 'ORDERBY#4',
    formula: 'ORDERBY(D1,1,2)',
    expect: { t: 'arr', v: [{ t: 'obj' }, { t: 'obj' }, { t: 'obj' }] },
  },
  {
    id: 'ORDERBY#5',
    formula: 'ORDERBY(0,-1,10000000000,0.5)',
    expect: {
      t: 'arr',
      v: [{ t: 'obj' }, { t: 'obj' }, { t: 'obj' }, { t: 'obj' }],
    },
  },
  { id: 'ORDERDESC#0', formula: 'ORDERDESC(1)', expect: { t: 'obj' } },
  { id: 'ORDERDESC#1', formula: 'ORDERDESC("foo")', expect: { t: 'obj' } },
  { id: 'ORDERDESC#2', formula: 'ORDERDESC(A1:A3)', expect: { t: 'obj' } },
  { id: 'ORDERDESC#3', formula: 'ORDERDESC(B1:C3)', expect: { t: 'obj' } },
  { id: 'ORDERDESC#4', formula: 'ORDERDESC(D1)', expect: { t: 'obj' } },
  { id: 'ORDERDESC#5', formula: 'ORDERDESC(0)', expect: { t: 'obj' } },
  {
    id: 'PARENT#4',
    formula: 'PARENT(D1,1)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'PARTITIONBY#0',
    formula: 'PARTITIONBY(1,2,3)',
    expect: { t: 'arr', v: [{ t: 'obj' }, { t: 'obj' }, { t: 'obj' }] },
  },
  {
    id: 'PARTITIONBY#1',
    formula: 'PARTITIONBY("foo","bar")',
    expect: { t: 'arr', v: [{ t: 'obj' }, { t: 'obj' }] },
  },
  {
    id: 'PARTITIONBY#2',
    formula: 'PARTITIONBY(A1:A3,1,2)',
    expect: { t: 'arr', v: [{ t: 'obj' }, { t: 'obj' }, { t: 'obj' }] },
  },
  {
    id: 'PARTITIONBY#3',
    formula: 'PARTITIONBY(B1:C3,1,2)',
    expect: { t: 'arr', v: [{ t: 'obj' }, { t: 'obj' }, { t: 'obj' }] },
  },
  {
    id: 'PARTITIONBY#4',
    formula: 'PARTITIONBY(D1,1,2)',
    expect: { t: 'arr', v: [{ t: 'obj' }, { t: 'obj' }, { t: 'obj' }] },
  },
  {
    id: 'PARTITIONBY#5',
    formula: 'PARTITIONBY(0,-1,10000000000,0.5)',
    expect: {
      t: 'arr',
      v: [{ t: 'obj' }, { t: 'obj' }, { t: 'obj' }, { t: 'obj' }],
    },
  },
  {
    id: 'PERCENTOF#4',
    formula: 'PERCENTOF(D1,1)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'PROPERTY#4',
    formula: 'PROPERTY(D1,1)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'REMOVEFILTERS#5',
    formula: 'REMOVEFILTERS(D1,1,2)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'TRIGGERFIELDVALUE#4',
    formula: 'TRIGGERFIELDVALUE(D1,1)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  { id: 'WINDOWDEF#0', formula: 'WINDOWDEF(1,2,3)', expect: { t: 'obj' } },
  {
    id: 'WINDOWDEF#1',
    formula: 'WINDOWDEF("foo","bar")',
    expect: { t: 'obj' },
  },
  { id: 'WINDOWDEF#2', formula: 'WINDOWDEF(A1:A3,1,2)', expect: { t: 'obj' } },
  { id: 'WINDOWDEF#3', formula: 'WINDOWDEF(B1:C3,1,2)', expect: { t: 'obj' } },
  { id: 'WINDOWDEF#4', formula: 'WINDOWDEF(D1,1,2)', expect: { t: 'obj' } },
  {
    id: 'WINDOWDEF#5',
    formula: 'WINDOWDEF(0,-1,10000000000)',
    expect: { t: 'obj' },
  },
  {
    id: 'WINDOWOVERDECONSTRUCT#0',
    formula: 'WINDOWOVERDECONSTRUCT(1,2,3)',
    expect: { t: 'obj' },
  },
  {
    id: 'WINDOWOVERDECONSTRUCT#1',
    formula: 'WINDOWOVERDECONSTRUCT(1,2,3,4)',
    expect: { t: 'obj' },
  },
  {
    id: 'WINDOWOVERDECONSTRUCT#2',
    formula: 'WINDOWOVERDECONSTRUCT("foo","bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'WINDOWOVERDECONSTRUCT#3',
    formula: 'WINDOWOVERDECONSTRUCT(A1:A3,1,2)',
    expect: { t: 'obj' },
  },
  {
    id: 'WINDOWOVERDECONSTRUCT#4',
    formula: 'WINDOWOVERDECONSTRUCT(B1:C3,1,2)',
    expect: { t: 'obj' },
  },
  {
    id: 'WINDOWOVERDECONSTRUCT#5',
    formula: 'WINDOWOVERDECONSTRUCT(D1,1,2)',
    expect: { t: 'obj' },
  },
  {
    id: 'WINDOWOVERDECONSTRUCT#6',
    formula: 'WINDOWOVERDECONSTRUCT(0,-1,10000000000,0.5)',
    expect: { t: 'obj' },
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
