/**
 * TASK 124 (statistics family): function parity pinned as unit tests (written in TASK 126).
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
    id: 'BETA.DIST#1',
    formula: 'BETA.DIST(1,2,3,4,5,6)',
    expect: { t: 'err', v: '#NUM!' },
  },
  { id: 'CHIINV#0', formula: 'CHIINV(1,2)', expect: { t: 'num', v: 0 } },
  {
    id: 'CHISQ.INV#0',
    formula: 'CHISQ.INV(1,2)',
    expect: { t: 'num', v: 128 },
  },
  {
    id: 'CHISQ.INV.RT#0',
    formula: 'CHISQ.INV.RT(1,2)',
    expect: { t: 'num', v: 0 },
  },
  {
    id: 'CHISQ.TEST#1',
    formula: 'CHISQ.TEST("foo","bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'CHISQ.TEST#4',
    formula: 'CHISQ.TEST(D1,1)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'CHITEST#1',
    formula: 'CHITEST("foo","bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'CHITEST#4',
    formula: 'CHITEST(D1,1)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'CORREL#2',
    formula: 'CORREL(A1:A3,1)',
    expect: { t: 'err', v: '#N/A' },
  },
  {
    id: 'CORREL#3',
    formula: 'CORREL(B1:C3,1)',
    expect: { t: 'err', v: '#N/A' },
  },
  { id: 'COUNTIF#3', formula: 'COUNTIF(B1:C3,1)', expect: { t: 'num', v: 1 } },
  {
    id: 'COUNTIFS#2',
    formula: 'COUNTIFS(A1:A3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'COUNTIFS#3',
    formula: 'COUNTIFS(B1:C3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'COUNTIFS#4',
    formula: 'COUNTIFS(D1,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  { id: 'COVAR#0', formula: 'COVAR(1,2)', expect: { t: 'err', v: '#DIV/0!' } },
  {
    id: 'COVAR#1',
    formula: 'COVAR("foo","bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  { id: 'COVAR#2', formula: 'COVAR(A1:A3,1)', expect: { t: 'err', v: '#N/A' } },
  { id: 'COVAR#3', formula: 'COVAR(B1:C3,1)', expect: { t: 'err', v: '#N/A' } },
  { id: 'COVAR#5', formula: 'COVAR(0,-1)', expect: { t: 'err', v: '#DIV/0!' } },
  {
    id: 'COVARIANCE.P#0',
    formula: 'COVARIANCE.P(1,2)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'COVARIANCE.P#1',
    formula: 'COVARIANCE.P("foo","bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'COVARIANCE.P#2',
    formula: 'COVARIANCE.P(A1:A3,1)',
    expect: { t: 'err', v: '#N/A' },
  },
  {
    id: 'COVARIANCE.P#3',
    formula: 'COVARIANCE.P(B1:C3,1)',
    expect: { t: 'err', v: '#N/A' },
  },
  {
    id: 'COVARIANCE.P#5',
    formula: 'COVARIANCE.P(0,-1)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'COVARIANCE.S#1',
    formula: 'COVARIANCE.S("foo","bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'COVARIANCE.S#2',
    formula: 'COVARIANCE.S(A1:A3,1)',
    expect: { t: 'err', v: '#N/A' },
  },
  {
    id: 'COVARIANCE.S#3',
    formula: 'COVARIANCE.S(B1:C3,1)',
    expect: { t: 'err', v: '#N/A' },
  },
  {
    id: 'CRITBINOM#0',
    formula: 'CRITBINOM(1,2,3)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'CRITBINOM#5',
    formula: 'CRITBINOM(0,-1,10000000000)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'F.INV#0',
    formula: 'F.INV(1,2,3)',
    expect: { t: 'numinf', v: 'Infinity' },
  },
  {
    id: 'F.INV.RT#0',
    formula: 'F.INV.RT(1,2,3)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'F.TEST#1',
    formula: 'F.TEST("foo","bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  { id: 'FINV#0', formula: 'FINV(1,2,3)', expect: { t: 'err', v: '#VALUE!' } },
  {
    id: 'FORECAST.LINEAR#0',
    formula: 'FORECAST.LINEAR(1,2,3)',
    expect: { t: 'err', v: '#NAME?' },
  },
  {
    id: 'FORECAST.LINEAR#1',
    formula: 'FORECAST.LINEAR("foo","bar",1)',
    expect: { t: 'err', v: '#NAME?' },
  },
  {
    id: 'FORECAST.LINEAR#2',
    formula: 'FORECAST.LINEAR(A1:A3,1,2)',
    expect: { t: 'err', v: '#NAME?' },
  },
  {
    id: 'FORECAST.LINEAR#3',
    formula: 'FORECAST.LINEAR(B1:C3,1,2)',
    expect: { t: 'err', v: '#NAME?' },
  },
  {
    id: 'FORECAST.LINEAR#4',
    formula: 'FORECAST.LINEAR(D1,1,2)',
    expect: { t: 'err', v: '#NAME?' },
  },
  {
    id: 'FORECAST.LINEAR#5',
    formula: 'FORECAST.LINEAR(0,-1,10000000000)',
    expect: { t: 'err', v: '#NAME?' },
  },
  {
    id: 'FTEST#1',
    formula: 'FTEST("foo","bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'GAMMA.INV#0',
    formula: 'GAMMA.INV(1,2,3)',
    expect: { t: 'num', v: 1.79769e308 },
  },
  {
    id: 'GAMMAINV#0',
    formula: 'GAMMAINV(1,2,3)',
    expect: { t: 'num', v: 1.79769e308 },
  },
  { id: 'GROWTH#0', formula: 'GROWTH(1,2,3)', expect: { t: 'num', v: 1 } },
  { id: 'GROWTH#1', formula: 'GROWTH(1,2,3,4)', expect: { t: 'num', v: 1 } },
  {
    id: 'GROWTH#2',
    formula: 'GROWTH("foo","bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'GROWTH#4',
    formula: 'GROWTH(B1:C3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'HYPGEOMDIST#5',
    formula: 'HYPGEOMDIST(0,-1,10000000000,0.5)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'INTERCEPT#1',
    formula: 'INTERCEPT("foo","bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'INTERCEPT#2',
    formula: 'INTERCEPT(A1:A3,1)',
    expect: { t: 'err', v: '#N/A' },
  },
  {
    id: 'INTERCEPT#3',
    formula: 'INTERCEPT(B1:C3,1)',
    expect: { t: 'err', v: '#N/A' },
  },
  {
    id: 'KURT#2',
    formula: 'KURT(A1:A3,1,2)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'KURT#3',
    formula: 'KURT(B1:C3,1,2)',
    expect: { t: 'num', v: -4.33910034602076 },
  },
  {
    id: 'KURT#5',
    formula: 'KURT(0,-1,10000000000,0.5)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  { id: 'LINEST#0', formula: 'LINEST(1,2,3)', expect: { t: 'num', v: 0 } },
  { id: 'LINEST#1', formula: 'LINEST(1,2,3,4)', expect: { t: 'num', v: 0 } },
  {
    id: 'LINEST#2',
    formula: 'LINEST("foo","bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'LINEST#3',
    formula: 'LINEST(A1:A3,1,2)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'LINEST#4',
    formula: 'LINEST(B1:C3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'LINEST#6',
    formula: 'LINEST(0,-1,10000000000,0.5)',
    expect: { t: 'num', v: 0 },
  },
  { id: 'LOGEST#0', formula: 'LOGEST(1,2,3)', expect: { t: 'num', v: 0 } },
  { id: 'LOGEST#1', formula: 'LOGEST(1,2,3,4)', expect: { t: 'num', v: 0 } },
  {
    id: 'LOGEST#2',
    formula: 'LOGEST("foo","bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'LOGEST#3',
    formula: 'LOGEST(A1:A3,1,2)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'LOGEST#4',
    formula: 'LOGEST(B1:C3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'LOGEST#6',
    formula: 'LOGEST(0,-1,10000000000,0.5)',
    expect: { t: 'num', v: 0 },
  },
  {
    id: 'LOGINV#0',
    formula: 'LOGINV(1,2,3)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'LOGINV#5',
    formula: 'LOGINV(0,-1,10000000000)',
    expect: { t: 'num', v: 0 },
  },
  {
    id: 'LOGNORM.INV#5',
    formula: 'LOGNORM.INV(0,-1,10000000000)',
    expect: { t: 'num', v: 0 },
  },
  {
    id: 'MODE.MULT#3',
    formula: 'MODE.MULT(B1:C3,1,2)',
    expect: { t: 'num', v: 0 },
  },
  {
    id: 'NORM.INV#0',
    formula: 'NORM.INV(1,2,3)',
    expect: { t: 'num', v: 1.79769e308 },
  },
  {
    id: 'NORM.INV#5',
    formula: 'NORM.INV(0,-1,10000000000)',
    expect: { t: 'num', v: -1.79769e308 },
  },
  {
    id: 'NORM.S.INV#0',
    formula: 'NORM.S.INV(1)',
    expect: { t: 'num', v: 1.79769e308 },
  },
  {
    id: 'NORM.S.INV#5',
    formula: 'NORM.S.INV(0)',
    expect: { t: 'num', v: -1.79769e308 },
  },
  {
    id: 'NORMINV#0',
    formula: 'NORMINV(1,2,3)',
    expect: { t: 'num', v: 1.79769e308 },
  },
  {
    id: 'NORMINV#5',
    formula: 'NORMINV(0,-1,10000000000)',
    expect: { t: 'num', v: -1.79769e308 },
  },
  {
    id: 'NORMSINV#0',
    formula: 'NORMSINV(1)',
    expect: { t: 'num', v: 1.79769e308 },
  },
  {
    id: 'NORMSINV#5',
    formula: 'NORMSINV(0)',
    expect: { t: 'num', v: -1.79769e308 },
  },
  {
    id: 'PEARSON#1',
    formula: 'PEARSON("foo","bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'PEARSON#2',
    formula: 'PEARSON(A1:A3,1)',
    expect: { t: 'err', v: '#N/A' },
  },
  {
    id: 'PEARSON#3',
    formula: 'PEARSON(B1:C3,1)',
    expect: { t: 'err', v: '#N/A' },
  },
  {
    id: 'PERCENTRANK#3',
    formula: 'PERCENTRANK(B1:C3,1,2)',
    expect: { t: 'num', v: 0.33 },
  },
  {
    id: 'PERCENTRANK.EXC#3',
    formula: 'PERCENTRANK.EXC(B1:C3,1,2)',
    expect: { t: 'num', v: 0.4 },
  },
  {
    id: 'PERCENTRANK.INC#3',
    formula: 'PERCENTRANK.INC(B1:C3,1,2)',
    expect: { t: 'num', v: 0.33 },
  },
  {
    id: 'QUARTILE.EXC#3',
    formula: 'QUARTILE.EXC(B1:C3,1)',
    expect: { t: 'err', v: '#NUM!' },
  },
  {
    id: 'RSQ#1',
    formula: 'RSQ("foo","bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  { id: 'RSQ#2', formula: 'RSQ(A1:A3,1)', expect: { t: 'err', v: '#N/A' } },
  { id: 'RSQ#3', formula: 'RSQ(B1:C3,1)', expect: { t: 'err', v: '#N/A' } },
  {
    id: 'SKEW.P#3',
    formula: 'SKEW.P(B1:C3,1,2)',
    expect: { t: 'num', v: 0.157987551437596 },
  },
  {
    id: 'SLOPE#1',
    formula: 'SLOPE("foo","bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  { id: 'SLOPE#2', formula: 'SLOPE(A1:A3,1)', expect: { t: 'err', v: '#N/A' } },
  { id: 'SLOPE#3', formula: 'SLOPE(B1:C3,1)', expect: { t: 'err', v: '#N/A' } },
  { id: 'STEYX#0', formula: 'STEYX(1,2)', expect: { t: 'err', v: '#DIV/0!' } },
  {
    id: 'STEYX#1',
    formula: 'STEYX("foo","bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  { id: 'STEYX#5', formula: 'STEYX(0,-1)', expect: { t: 'err', v: '#DIV/0!' } },
  { id: 'T#2', formula: 'T(A1:A3)', expect: { t: 'str', v: '' } },
  { id: 'T#3', formula: 'T(B1:C3)', expect: { t: 'str', v: '' } },
  { id: 'T#4', formula: 'T(D1)', expect: { t: 'str', v: '' } },
  { id: 'T.INV#0', formula: 'T.INV(1,2)', expect: { t: 'num', v: 134217728 } },
  {
    id: 'T.TEST#1',
    formula: 'T.TEST("foo","bar",1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  { id: 'TREND#0', formula: 'TREND(1,2,3)', expect: { t: 'num', v: 1 } },
  { id: 'TREND#1', formula: 'TREND(1,2,3,4)', expect: { t: 'num', v: 1 } },
  {
    id: 'TREND#2',
    formula: 'TREND("foo","bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'TREND#4',
    formula: 'TREND(B1:C3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'TREND#6',
    formula: 'TREND(0,-1,10000000000,0.5)',
    expect: { t: 'num', v: 0 },
  },
  {
    id: 'TTEST#1',
    formula: 'TTEST("foo","bar",1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'Z.TEST#0',
    formula: 'Z.TEST(1,2,3)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'Z.TEST#1',
    formula: 'Z.TEST("foo","bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'Z.TEST#3',
    formula: 'Z.TEST(B1:C3,1,2)',
    expect: { t: 'num', v: 0.0668072012688581 },
  },
  {
    id: 'Z.TEST#5',
    formula: 'Z.TEST(0,-1,10000000000)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'ZTEST#0',
    formula: 'ZTEST(1,2,3)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'ZTEST#1',
    formula: 'ZTEST("foo","bar")',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'ZTEST#3',
    formula: 'ZTEST(B1:C3,1,2)',
    expect: { t: 'num', v: 0.0668072012688581 },
  },
  {
    id: 'ZTEST#5',
    formula: 'ZTEST(0,-1,10000000000)',
    expect: { t: 'err', v: '#DIV/0!' },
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
