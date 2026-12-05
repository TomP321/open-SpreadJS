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
    id: 'date-328',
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
    formula: 'DATE(2024,2,29)',
    expect: [
      [
        {
          date: '2024-02-29T00:00:00.000Z',
        },
      ],
    ],
  },
  {
    id: 'date-329',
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
    formula: 'DATE(2023,2,29)',
    expect: [
      [
        {
          date: '2023-03-01T00:00:00.000Z',
        },
      ],
    ],
  },
  {
    id: 'date-330',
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
    formula: 'DATE(2024,13,1)',
    expect: [
      [
        {
          date: '2025-01-01T00:00:00.000Z',
        },
      ],
    ],
  },
  {
    id: 'date-331',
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
    formula: 'DATE(1900,2,29)',
    expect: [
      [
        {
          date: '1900-03-01T00:00:00.000Z',
        },
      ],
    ],
  },
  {
    id: 'date-332',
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
    formula: 'DATE(1899,12,31)',
    expect: [
      [
        {
          date: '3799-12-31T00:00:00.000Z',
        },
      ],
    ],
  },
  {
    id: 'date-333',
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
    formula: 'YEAR(45000)',
    expect: [[2023]],
  },
  {
    id: 'date-334',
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
    formula: 'MONTH(45000)',
    expect: [[3]],
  },
  {
    id: 'date-335',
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
    formula: 'DAY(45000)',
    expect: [[15]],
  },
  {
    id: 'date-336',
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
    formula: 'WEEKDAY(45000)',
    expect: [[4]],
  },
  {
    id: 'date-337',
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
    formula: 'WEEKDAY(45000,2)',
    expect: [[3]],
  },
  {
    id: 'date-338',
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
    formula: 'WEEKNUM(45000)',
    expect: [[11]],
  },
  {
    id: 'date-339',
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
    formula: 'ISOWEEKNUM(45000)',
    expect: [[11]],
  },
  {
    id: 'date-340',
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
    formula: 'EDATE(45000,1)',
    expect: [
      [
        {
          date: '2023-04-15T00:00:00.000Z',
        },
      ],
    ],
  },
  {
    id: 'date-341',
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
    formula: 'EOMONTH(45000,-1)',
    expect: [
      [
        {
          date: '2023-02-28T00:00:00.000Z',
        },
      ],
    ],
  },
  {
    id: 'date-342',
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
    formula: 'DATEVALUE("2024-03-15")',
    expect: [[45366]],
  },
  {
    id: 'date-343',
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
    formula: 'DATEVALUE("3/15/2024")',
    expect: [[45366]],
  },
  {
    id: 'date-344',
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
    formula: 'TIMEVALUE("13:30")',
    expect: [[0.5625]],
  },
  {
    id: 'date-345',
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
    formula: 'TIME(25,61,61)',
    expect: [
      [
        {
          date: '1899-12-31T02:02:01.000Z',
        },
      ],
    ],
  },
  {
    id: 'date-346',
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
    formula: 'HOUR(0.75)',
    expect: [[18]],
  },
  {
    id: 'date-347',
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
    formula: 'MINUTE(0.7513)',
    expect: [[1]],
  },
  {
    id: 'date-348',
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
    formula: 'SECOND(0.75139)',
    expect: [[0]],
  },
  {
    id: 'date-349',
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
    formula: 'NETWORKDAYS(45000,45030)',
    expect: [[23]],
  },
  {
    id: 'date-350',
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
    formula: 'NETWORKDAYS.INTL(45000,45030,11)',
    expect: [[27]],
  },
  {
    id: 'date-351',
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
    formula: 'WORKDAY(45000,10)',
    expect: [[45014]],
  },
  {
    id: 'date-352',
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
    formula: 'WORKDAY.INTL(45000,10,"0000011")',
    expect: [[45014]],
  },
  {
    id: 'date-353',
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
    formula: 'DAYS(45030,45000)',
    expect: [[30]],
  },
  {
    id: 'date-354',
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
    formula: 'DAYS360(45000,45100)',
    expect: [[98]],
  },
  {
    id: 'date-355',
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
    formula: 'DATEDIF(45000,45400,"m")',
    expect: [[13]],
  },
  {
    id: 'date-356',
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
    formula: 'DATEDIF(45000,45400,"md")',
    expect: [[3]],
  },
  {
    id: 'date-357',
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
    formula: 'YEARFRAC(45000,45400)',
    expect: [[1.09166666666667]],
  },
  {
    id: 'date-358',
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
    formula: 'YEARFRAC(45000,45400,1)',
    expect: [[1.09439124487004]],
  },
  {
    id: 'date-359',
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
    formula: 'YEAR("2024-05-01")',
    expect: [[2024]],
  },
  {
    id: 'date-360',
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
    formula: 'DATE(2024,1,1)+0.5',
    expect: [[45292.5]],
  },
  {
    id: 'date-361',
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
    formula: 'TEXT(DATE(2024,1,1),"dddd")',
    expect: [['Monday']],
  },
  {
    id: 'date-362',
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
    formula: 'TODAY()-TODAY()',
    expect: [[0]],
  },
  {
    id: 'date-363',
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
    formula: 'INT(NOW())=TODAY()',
    expect: [[true]],
  },
  {
    id: 'date-cell-arith',
    cells: {
      A1: {
        date: '2024-01-15T00:00:00',
      },
    },
    formula: 'A1+30',
    at: 'B1',
    expect: [[45336]],
  },
  {
    id: 'date-cell-year',
    cells: {
      A1: {
        date: '2024-01-15T00:00:00',
      },
    },
    formula: 'YEAR(A1)',
    at: 'B1',
    expect: [[2024]],
  },
];

describe('calc-oracle-date', () => {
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
