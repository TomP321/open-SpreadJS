/**
 * TASK 80: calc behaviour pinned from the differential oracle
 * (apps/compare/oracle cases run against the official SpreadJS 19.2.5 trial,
 * TZ=UTC; every expectation below is the trial's own answer recorded in
 * test-results/oracle/report.json — never hand-written).
 */
import { describe, it } from 'vitest';
import { GC } from '../lib/main.ts';

type Norm =
  | null
  | number
  | string
  | boolean
  | { error: string }
  | { date: string }
  | { other: string }
  | { json: unknown };
type Case = {
  id: string;
  cells?: Record<string, unknown>;
  formula: string;
  at?: string;
  read?: string[];
  options?: Record<string, unknown>;
  expect: Norm[][];
};

function normalize(v: unknown): Norm {
  if (v === undefined || v === null) return null;
  if (typeof v === 'number')
    return Number.isFinite(v) ? v : { other: String(v) };
  if (typeof v === 'string' || typeof v === 'boolean') return v;
  if (v instanceof Date)
    return {
      date: Number.isNaN(v.getTime())
        ? 'Invalid'
        : new Date(v.getTime() - v.getTimezoneOffset() * 60000).toISOString(),
    };
  const s = String(v);
  if (/^#[A-Z0-9/!?]+[!?A]?$/.test(s)) return { error: s };
  return { other: s };
}
const LETTERS = (s: string) =>
  [...s.toUpperCase()].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1;
function addr(a: string): [number, number] {
  const m = /^([A-Za-z]+)(\d+)$/.exec(a)!;
  return [Number(m[2]) - 1, LETTERS(m[1]!)];
}
function runCase(c: Case): Norm[][] {
  const wb = new GC.Spread.Sheets.Workbook();
  for (const [k, v] of Object.entries(c.options ?? {}))
    (wb.options as Record<string, unknown>)[k] = v;
  const sheet = wb.getActiveSheet();
  for (const [a, value] of Object.entries(c.cells ?? {})) {
    const [r, col] = addr(a);
    if (typeof value === 'string' && value.startsWith('='))
      sheet.setFormula(r, col, value.slice(1));
    else if (value && typeof value === 'object' && 'date' in value)
      sheet.setValue(
        r,
        col,
        ((s) => (/Z$/.test(s) ? new Date(s.slice(0, -1)) : new Date(s)))(
          (value as { date: string }).date,
        ),
      );
    else sheet.setValue(r, col, value as never);
  }
  const at = addr(c.at ?? 'H1');
  sheet.setFormula(at[0], at[1], c.formula);
  wb.calculate();
  const flat: Norm[] = [];
  for (const spec of c.read ?? [c.at ?? 'H1']) {
    const [a, b = a] = spec.split(':');
    const [r1, c1] = addr(a!);
    const [r2, c2] = addr(b!);
    for (let r = r1; r <= r2; r++)
      for (let col = c1; col <= c2; col++)
        flat.push(normalize(sheet.getValue(r, col)));
  }
  return [flat];
}
function sameValue(a: Norm, b: Norm): boolean {
  if (typeof a === 'number' && typeof b === 'number') {
    if (a === b) return true;
    const scale = Math.max(Math.abs(a), Math.abs(b), 1e-300);
    return Math.abs(a - b) / scale < 1e-12 || Math.abs(a - b) < 1e-15;
  }
  return JSON.stringify(a) === JSON.stringify(b);
}

const CASES: Case[] = [
  {
    id: 'lookup-285',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'VLOOKUP(3,A1:C5,2,FALSE)',
    expect: [[30.5]],
  },
  {
    id: 'lookup-286',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'VLOOKUP(3.5,A1:C5,2,TRUE)',
    expect: [[30.5]],
  },
  {
    id: 'lookup-287',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'VLOOKUP(9,A1:C5,2,FALSE)',
    expect: [
      [
        {
          error: '#N/A',
        },
      ],
    ],
  },
  {
    id: 'lookup-288',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'VLOOKUP("banana",C1:C3,1,FALSE)',
    expect: [['Banana']],
  },
  {
    id: 'lookup-289',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'VLOOKUP(1,A1:B5,3,FALSE)',
    expect: [
      [
        {
          error: '#REF!',
        },
      ],
    ],
  },
  {
    id: 'lookup-290',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'HLOOKUP(2,{1,2,3;"a","b","c"},2,FALSE)',
    expect: [['b']],
  },
  {
    id: 'lookup-291',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'INDEX(A1:C5,2,3)',
    expect: [['Banana']],
  },
  {
    id: 'lookup-292',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'INDEX(A1:C5,0,1)',
    expect: [[1]],
  },
  {
    id: 'lookup-293',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'INDEX(A1:C5,6,1)',
    expect: [
      [
        {
          error: '#REF!',
        },
      ],
    ],
  },
  {
    id: 'lookup-294',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'MATCH(3,A1:A5,0)',
    expect: [[3]],
  },
  {
    id: 'lookup-295',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'MATCH(3.5,A1:A5,1)',
    expect: [[3]],
  },
  {
    id: 'lookup-296',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'MATCH("b*",C1:C3,0)',
    expect: [[2]],
  },
  {
    id: 'lookup-297',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'MATCH(9,A1:A5,-1)',
    expect: [
      [
        {
          error: '#N/A',
        },
      ],
    ],
  },
  {
    id: 'lookup-298',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'XLOOKUP(4,A1:A5,C1:C5,"none")',
    expect: [['']],
  },
  {
    id: 'lookup-299',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'XLOOKUP(9,A1:A5,C1:C5,"none")',
    expect: [['none']],
  },
  {
    id: 'lookup-300',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'XLOOKUP(3.5,A1:A5,A1:A5,,1)',
    expect: [[4]],
  },
  {
    id: 'lookup-301',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'XMATCH(4,A1:A5)',
    expect: [[4]],
  },
  {
    id: 'lookup-302',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'LOOKUP(2.5,A1:A5,B1:B5)',
    expect: [[-20]],
  },
  {
    id: 'lookup-303',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'OFFSET(A1,2,1)',
    expect: [[30.5]],
  },
  {
    id: 'lookup-304',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'SUM(OFFSET(A1,0,0,3,1))',
    expect: [[6]],
  },
  {
    id: 'lookup-305',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'INDIRECT("B2")',
    expect: [[-20]],
  },
  {
    id: 'lookup-306',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'INDIRECT("R2C2",FALSE)',
    expect: [[-20]],
  },
  {
    id: 'lookup-307',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'SUM(INDIRECT("A1:A"&3))',
    expect: [[6]],
  },
  {
    id: 'lookup-308',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'ADDRESS(2,3)',
    expect: [['$C$2']],
  },
  {
    id: 'lookup-309',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'ADDRESS(2,3,4)',
    expect: [['C2']],
  },
  {
    id: 'lookup-310',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'ADDRESS(2,3,1,FALSE)',
    expect: [['R2C3']],
  },
  {
    id: 'lookup-311',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'CHOOSECOLS(A1:C2,2)',
    expect: [
      [
        {
          error: '#NAME?',
        },
      ],
    ],
  },
  {
    id: 'lookup-312',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'TRANSPOSE(A1:A3)',
    expect: [[1]],
  },
  {
    id: 'lookup-313',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'SORT({3;1;2})',
    expect: [
      [
        {
          error: '#NAME?',
        },
      ],
    ],
  },
  {
    id: 'lookup-314',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'SORTBY(C1:C3,A1:A3,-1)',
    expect: [
      [
        {
          error: '#NAME?',
        },
      ],
    ],
  },
  {
    id: 'lookup-315',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'UNIQUE({1;2;2;3})',
    expect: [
      [
        {
          error: '#NAME?',
        },
      ],
    ],
  },
  {
    id: 'lookup-316',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'FILTER(A1:A5,A1:A5>2)',
    expect: [
      [
        {
          error: '#NAME?',
        },
      ],
    ],
  },
  {
    id: 'lookup-317',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'FILTER(A1:A5,A1:A5>9,"none")',
    expect: [
      [
        {
          error: '#NAME?',
        },
      ],
    ],
  },
  {
    id: 'lookup-318',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'SEQUENCE(3,2,10,5)',
    expect: [
      [
        {
          error: '#NAME?',
        },
      ],
    ],
  },
  {
    id: 'lookup-319',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'TAKE(A1:A5,2)',
    expect: [
      [
        {
          error: '#NAME?',
        },
      ],
    ],
  },
  {
    id: 'lookup-320',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'DROP(A1:A5,3)',
    expect: [
      [
        {
          error: '#NAME?',
        },
      ],
    ],
  },
  {
    id: 'lookup-321',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'VSTACK({1,2},{3,4})',
    expect: [
      [
        {
          error: '#NAME?',
        },
      ],
    ],
  },
  {
    id: 'lookup-322',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'HSTACK(1,{2,3})',
    expect: [
      [
        {
          error: '#NAME?',
        },
      ],
    ],
  },
  {
    id: 'lookup-323',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'TOCOL({1,2;3,4})',
    expect: [
      [
        {
          error: '#NAME?',
        },
      ],
    ],
  },
  {
    id: 'lookup-324',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'WRAPROWS({1,2,3,4,5},2)',
    expect: [
      [
        {
          error: '#NAME?',
        },
      ],
    ],
  },
  {
    id: 'lookup-325',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'EXPAND({1,2},2,3,0)',
    expect: [
      [
        {
          error: '#NAME?',
        },
      ],
    ],
  },
  {
    id: 'lookup-326',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'AREAS((A1,B2:C3))',
    expect: [[2]],
  },
  {
    id: 'lookup-327',
    cells: {
      A1: 1,
      A2: 2,
      A3: 3,
      A4: 4,
      A5: 5,
      B1: 10,
      B2: -20,
      B3: 30.5,
      B4: 'text',
      B5: true,
      C1: 'apple',
      C2: 'Banana',
      C3: 'cherry',
      C4: '',
      C5: '  spaced  ',
    },
    formula: 'FORMULATEXT(A1)',
    expect: [
      [
        {
          error: '#N/A',
        },
      ],
    ],
  },
  {
    id: 'spill-sequence',
    cells: {},
    formula: 'SEQUENCE(3,2)',
    at: 'A1',
    read: ['A1:B3'],
    options: {
      allowDynamicArray: true,
    },
    expect: [[1, 2, 3, 4, 5, 6]],
  },
  {
    id: 'spill-blocked',
    cells: {
      A2: 'x',
    },
    formula: 'SEQUENCE(3)',
    at: 'A1',
    read: ['A1:A3'],
    options: {
      allowDynamicArray: true,
    },
    expect: [
      [
        {
          error: '#SPILL!',
        },
        'x',
        null,
      ],
    ],
  },
  {
    id: 'spill-ref',
    cells: {
      A1: '=SEQUENCE(4)',
    },
    formula: 'SUM(A1#)',
    at: 'C1',
    options: {
      allowDynamicArray: true,
    },
    expect: [[10]],
  },
];

describe('calc-oracle-lookup', () => {
  it.each(CASES)('$id: =$formula', (c) => {
    const got = runCase(c);
    for (let i = 0; i < c.expect.length; i++)
      for (let j = 0; j < c.expect[i]!.length; j++) {
        if (!sameValue(got[i]?.[j], c.expect[i]![j]))
          throw new Error(
            `${c.id}: =${c.formula} at [${i}][${j}]: got ${JSON.stringify(got[i]?.[j])}, trial wants ${JSON.stringify(c.expect[i]![j])}`,
          );
      }
  });
});
