/**
 * TASK 124 (engineering family (Bessel, base conversion, complex)): function parity pinned as unit tests (written in TASK 126).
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
    id: 'BESSELK#0',
    formula: 'BESSELK(1,2)',
    expect: { t: 'num', v: 1.62483889863518 },
  },
  {
    id: 'BESSELY#0',
    formula: 'BESSELY(1,2)',
    expect: { t: 'num', v: -1.65068260681625 },
  },
  {
    id: 'BIN2HEX#1',
    formula: 'BIN2HEX("foo","bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'BIN2HEX#5',
    formula: 'BIN2HEX(0,-1)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'BIN2OCT#1',
    formula: 'BIN2OCT("foo","bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'BIN2OCT#5',
    formula: 'BIN2OCT(0,-1)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'DEC2BIN#5',
    formula: 'DEC2BIN(0,-1)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'DEC2HEX#5',
    formula: 'DEC2HEX(0,-1)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'DEC2OCT#5',
    formula: 'DEC2OCT(0,-1)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'HEX2BIN#1',
    formula: 'HEX2BIN("foo","bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'HEX2BIN#5',
    formula: 'HEX2BIN(0,-1)',
    expect: { t: 'err', v: '#NUM!' },
  },
  { id: 'HEX2DEC#1', formula: 'HEX2DEC("foo")', expect: { t: 'num', v: 15 } },
  {
    id: 'HEX2OCT#1',
    formula: 'HEX2OCT("foo","bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'HEX2OCT#5',
    formula: 'HEX2OCT(0,-1)',
    expect: { t: 'err', v: '#NUM!' },
  },
  { id: 'IMCSC#5', formula: 'IMCSC(0)', expect: { t: 'err', v: '#NUM!' } },
  {
    id: 'IMCSCH#0',
    formula: 'IMCSCH(1)',
    expect: { t: 'str', v: '0.8509181282393216' },
  },
  { id: 'IMLN#5', formula: 'IMLN(0)', expect: { t: 'err', v: '#NUM!' } },
  { id: 'IMLOG10#5', formula: 'IMLOG10(0)', expect: { t: 'err', v: '#NUM!' } },
  { id: 'IMLOG2#5', formula: 'IMLOG2(0)', expect: { t: 'err', v: '#NUM!' } },
  {
    id: 'IMPOWER#1',
    formula: 'IMPOWER("foo","bar")',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'IMPOWER#5',
    formula: 'IMPOWER(0,-1)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'IMPRODUCT#2',
    formula: 'IMPRODUCT(A1:A3,1,2)',
    expect: { t: 'str', v: '12' },
  },
  {
    id: 'IMPRODUCT#3',
    formula: 'IMPRODUCT(B1:C3,1,2)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'IMPRODUCT#4',
    formula: 'IMPRODUCT(D1,1,2)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'IMSEC#0',
    formula: 'IMSEC(1)',
    expect: { t: 'str', v: '1.8508157176809255' },
  },
  {
    id: 'IMSECH#0',
    formula: 'IMSECH(1)',
    expect: { t: 'str', v: '0.6480542736638855' },
  },
  { id: 'IMSUM#2', formula: 'IMSUM(A1:A3,1,2)', expect: { t: 'str', v: '9' } },
  {
    id: 'IMSUM#3',
    formula: 'IMSUM(B1:C3,1,2)',
    expect: { t: 'err', v: '#NUM!' },
  },
  { id: 'IMSUM#4', formula: 'IMSUM(D1,1,2)', expect: { t: 'err', v: '#NUM!' } },
  {
    id: 'OCT2BIN#1',
    formula: 'OCT2BIN("foo","bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'OCT2BIN#5',
    formula: 'OCT2BIN(0,-1)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'OCT2HEX#1',
    formula: 'OCT2HEX("foo","bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'OCT2HEX#5',
    formula: 'OCT2HEX(0,-1)',
    expect: { t: 'err', v: '#NUM!' },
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
