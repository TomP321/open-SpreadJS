/**
 * TASK 124 (barcode (BC_*) family): function parity pinned as unit tests (written in TASK 126).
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
    id: 'BC_CODABAR#4',
    formula: 'BC_CODABAR(D1,1,2)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'BC_CODE128#4',
    formula: 'BC_CODE128(D1,1,2)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  { id: 'BC_CODE39#0', formula: 'BC_CODE39(1,2,3)', expect: { t: 'obj' } },
  {
    id: 'BC_CODE39#2',
    formula: 'BC_CODE39(A1:A3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'BC_CODE39#3',
    formula: 'BC_CODE39(B1:C3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'BC_CODE39#4',
    formula: 'BC_CODE39(D1,1,2)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  { id: 'BC_CODE49#0', formula: 'BC_CODE49(1,2,3)', expect: { t: 'obj' } },
  {
    id: 'BC_CODE49#1',
    formula: 'BC_CODE49("foo","bar")',
    expect: { t: 'obj' },
  },
  {
    id: 'BC_CODE49#2',
    formula: 'BC_CODE49(A1:A3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'BC_CODE49#3',
    formula: 'BC_CODE49(B1:C3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'BC_CODE49#4',
    formula: 'BC_CODE49(D1,1,2)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  { id: 'BC_CODE93#0', formula: 'BC_CODE93(1,2,3)', expect: { t: 'obj' } },
  {
    id: 'BC_CODE93#2',
    formula: 'BC_CODE93(A1:A3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'BC_CODE93#3',
    formula: 'BC_CODE93(B1:C3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'BC_CODE93#4',
    formula: 'BC_CODE93(D1,1,2)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'BC_DATAMATRIX#0',
    formula: 'BC_DATAMATRIX(1,2,3)',
    expect: { t: 'obj' },
  },
  {
    id: 'BC_DATAMATRIX#1',
    formula: 'BC_DATAMATRIX("foo","bar")',
    expect: { t: 'obj' },
  },
  {
    id: 'BC_DATAMATRIX#2',
    formula: 'BC_DATAMATRIX(A1:A3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'BC_DATAMATRIX#3',
    formula: 'BC_DATAMATRIX(B1:C3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'BC_DATAMATRIX#4',
    formula: 'BC_DATAMATRIX(D1,1,2)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  { id: 'BC_EAN13#0', formula: 'BC_EAN13(1,2,3)', expect: { t: 'obj' } },
  {
    id: 'BC_EAN13#4',
    formula: 'BC_EAN13(D1,1,2)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  { id: 'BC_EAN8#0', formula: 'BC_EAN8(1,2,3)', expect: { t: 'obj' } },
  {
    id: 'BC_EAN8#4',
    formula: 'BC_EAN8(D1,1,2)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'BC_EAN8#5',
    formula: 'BC_EAN8(0,-1,10000000000,0.5)',
    expect: { t: 'obj' },
  },
  { id: 'BC_GS1_128#0', formula: 'BC_GS1_128(1,2,3)', expect: { t: 'obj' } },
  {
    id: 'BC_GS1_128#1',
    formula: 'BC_GS1_128("foo","bar")',
    expect: { t: 'obj' },
  },
  {
    id: 'BC_GS1_128#2',
    formula: 'BC_GS1_128(A1:A3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'BC_GS1_128#3',
    formula: 'BC_GS1_128(B1:C3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'BC_GS1_128#4',
    formula: 'BC_GS1_128(D1,1,2)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  { id: 'BC_PDF417#0', formula: 'BC_PDF417(1,2,3)', expect: { t: 'obj' } },
  {
    id: 'BC_PDF417#1',
    formula: 'BC_PDF417("foo","bar")',
    expect: { t: 'obj' },
  },
  {
    id: 'BC_PDF417#2',
    formula: 'BC_PDF417(A1:A3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'BC_PDF417#3',
    formula: 'BC_PDF417(B1:C3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'BC_PDF417#4',
    formula: 'BC_PDF417(D1,1,2)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
  {
    id: 'BC_PDF417#5',
    formula: 'BC_PDF417(0,-1,10000000000,0.5)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  { id: 'BC_QRCODE#0', formula: 'BC_QRCODE(1,2,3)', expect: { t: 'obj' } },
  {
    id: 'BC_QRCODE#1',
    formula: 'BC_QRCODE("foo","bar")',
    expect: { t: 'obj' },
  },
  {
    id: 'BC_QRCODE#2',
    formula: 'BC_QRCODE(A1:A3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'BC_QRCODE#3',
    formula: 'BC_QRCODE(B1:C3,1,2)',
    expect: { t: 'err', v: '#VALUE!' },
  },
  {
    id: 'BC_QRCODE#4',
    formula: 'BC_QRCODE(D1,1,2)',
    expect: { t: 'err', v: '#DIV/0!' },
  },
];

// The BC_* formula layer is registered by the barcode add-in (TASK 72).
(
  GC.Spread.Sheets as unknown as { _registerBarcodeFunctions?: () => void }
)._registerBarcodeFunctions?.();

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
