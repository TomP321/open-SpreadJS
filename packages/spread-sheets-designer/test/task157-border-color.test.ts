/* eslint-disable @typescript-eslint/no-explicit-any */
/*
 * TASK 157 item 1 — Home > Border gallery commands, measured on the 19.2.5 trial over a 3x4
 * selection at (1,1) with a real click on the dropdown item
 * (`.probe/t157/k1f-border-dump.mjs` -> `k1-borders-official.json`).
 * Two facts the trial pins: which EDGE CELLS of the selection each command touches (TASK 75)
 * and the border object it writes there: a `LineBorder` whose colour reads back `black`, while
 * the workbook JSON keeps writing the bare `{style: n}` (the default colour is not serialized).
 */
import { beforeEach, describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { applyBorder } from '../lib/commands/style-actions.ts';
import { Designer } from '../lib/designer.ts';

type Expect = Record<string, Record<string, [number, string]>>;

// command -> "row,col" -> edge -> [style, color] exactly as the trial left them.
const TRIAL: Record<string, Expect> = {
  bottomBorder: {
    '3,1': { borderBottom: [1, 'black'] },
    '3,2': { borderBottom: [1, 'black'] },
    '3,3': { borderBottom: [1, 'black'] },
    '3,4': { borderBottom: [1, 'black'] },
  },
  topBorder: {
    '1,1': { borderTop: [1, 'black'] },
    '1,2': { borderTop: [1, 'black'] },
    '1,3': { borderTop: [1, 'black'] },
    '1,4': { borderTop: [1, 'black'] },
  },
  leftBorder: {
    '1,1': { borderLeft: [1, 'black'] },
    '2,1': { borderLeft: [1, 'black'] },
    '3,1': { borderLeft: [1, 'black'] },
  },
  rightBorder: {
    '1,4': { borderRight: [1, 'black'] },
    '2,4': { borderRight: [1, 'black'] },
    '3,4': { borderRight: [1, 'black'] },
  },
  noBorder: {},
  allBorder: Object.fromEntries(
    [1, 2, 3].flatMap((r) =>
      [1, 2, 3, 4].map((c) => [
        `${r},${c}`,
        {
          borderLeft: [1, 'black'],
          borderRight: [1, 'black'],
          borderTop: [1, 'black'],
          borderBottom: [1, 'black'],
        },
      ]),
    ),
  ),
  outsideBorder: {
    '1,1': { borderLeft: [1, 'black'], borderTop: [1, 'black'] },
    '1,2': { borderTop: [1, 'black'] },
    '1,3': { borderTop: [1, 'black'] },
    '1,4': { borderTop: [1, 'black'], borderRight: [1, 'black'] },
    '2,1': { borderLeft: [1, 'black'] },
    '2,4': { borderRight: [1, 'black'] },
    '3,1': { borderLeft: [1, 'black'], borderBottom: [1, 'black'] },
    '3,2': { borderBottom: [1, 'black'] },
    '3,3': { borderBottom: [1, 'black'] },
    '3,4': { borderRight: [1, 'black'], borderBottom: [1, 'black'] },
  },
  thickBoxBorder: {
    '1,1': { borderLeft: [5, 'black'], borderTop: [5, 'black'] },
    '1,2': { borderTop: [5, 'black'] },
    '1,3': { borderTop: [5, 'black'] },
    '1,4': { borderTop: [5, 'black'], borderRight: [5, 'black'] },
    '2,1': { borderLeft: [5, 'black'] },
    '2,4': { borderRight: [5, 'black'] },
    '3,1': { borderLeft: [5, 'black'], borderBottom: [5, 'black'] },
    '3,2': { borderBottom: [5, 'black'] },
    '3,3': { borderBottom: [5, 'black'] },
    '3,4': { borderRight: [5, 'black'], borderBottom: [5, 'black'] },
  },
  bottomDoubleBorder: {
    '3,1': { borderBottom: [6, 'black'] },
    '3,2': { borderBottom: [6, 'black'] },
    '3,3': { borderBottom: [6, 'black'] },
    '3,4': { borderBottom: [6, 'black'] },
  },
  thickBottomBorder: {
    '3,1': { borderBottom: [5, 'black'] },
    '3,2': { borderBottom: [5, 'black'] },
    '3,3': { borderBottom: [5, 'black'] },
    '3,4': { borderBottom: [5, 'black'] },
  },
  topBottomBorder: {
    '1,1': { borderTop: [1, 'black'] },
    '1,2': { borderTop: [1, 'black'] },
    '1,3': { borderTop: [1, 'black'] },
    '1,4': { borderTop: [1, 'black'] },
    '3,1': { borderBottom: [1, 'black'] },
    '3,2': { borderBottom: [1, 'black'] },
    '3,3': { borderBottom: [1, 'black'] },
    '3,4': { borderBottom: [1, 'black'] },
  },
  topThickBottomBorder: {
    '1,1': { borderTop: [1, 'black'] },
    '1,2': { borderTop: [1, 'black'] },
    '1,3': { borderTop: [1, 'black'] },
    '1,4': { borderTop: [1, 'black'] },
    '3,1': { borderBottom: [5, 'black'] },
    '3,2': { borderBottom: [5, 'black'] },
    '3,3': { borderBottom: [5, 'black'] },
    '3,4': { borderBottom: [5, 'black'] },
  },
  topDoubleBottomBorder: {
    '1,1': { borderTop: [1, 'black'] },
    '1,2': { borderTop: [1, 'black'] },
    '1,3': { borderTop: [1, 'black'] },
    '1,4': { borderTop: [1, 'black'] },
    '3,1': { borderBottom: [6, 'black'] },
    '3,2': { borderBottom: [6, 'black'] },
    '3,3': { borderBottom: [6, 'black'] },
    '3,4': { borderBottom: [6, 'black'] },
  },
};

describe('TASK 157: Home > Border commands', () => {
  let sheet: any, d: any;
  beforeEach(() => {
    const workbook = new GC.Spread.Sheets.Workbook();
    sheet = workbook.getActiveSheet();
    d = Object.assign(Object.create(Designer.prototype), {
      gc: GC,
      getWorkbook: () => workbook,
      invalidate: () => undefined,
    });
    sheet.setSelection(1, 1, 3, 4);
  });

  for (const [command, expected] of Object.entries(TRIAL)) {
    it(`${command}: the trial's edge cells with LineBorder colour black`, () => {
      applyBorder(d, command);
      for (let row = 1; row <= 3; row++)
        for (let col = 1; col <= 4; col++) {
          const style = sheet.getStyle(row, col) || {};
          const want = expected[`${row},${col}`] || {};
          for (const edge of [
            'borderLeft',
            'borderRight',
            'borderTop',
            'borderBottom',
          ]) {
            const got = style[edge];
            if (want[edge] === undefined) {
              // No Border clears every edge to null (trial-measured, k1n-noborder); every other
              // command leaves the untouched edges absent.
              expect(got, `${row},${col}.${edge}`).toBe(
                command === 'noBorder' ? null : undefined,
              );
            } else {
              expect([got.style, got.color], `${row},${col}.${edge}`).toEqual(
                want[edge],
              );
            }
          }
        }
      // The workbook JSON keeps the trial's shape: `{style: n}`, no colour.
      const json = JSON.stringify(
        (sheet.toJSON().data as Record<string, unknown>).dataTable ?? {},
      );
      const found = json.match(/"border[A-Za-z]+":\{[^}]*\}/g) ?? [];
      expect(found.length > 0 || command === 'noBorder').toBe(true);
      for (const one of found) expect(one.includes('color')).toBe(false);
    });
  }

  it('the JSON keeps the trial border shape while the live LineBorder reports the colour', () => {
    applyBorder(d, 'bottomBorder');
    const data = sheet.toJSON().data as
      Record<string, Record<string, Record<string, unknown>>> | undefined;
    const dataTable = data?.dataTable as
      Record<string, Record<string, Record<string, unknown>>> | undefined;
    const cell = dataTable?.[String(3)]?.[String(1)] as
      Record<string, unknown> | undefined;
    expect(cell?.style).toEqual({ borderBottom: { style: 1 } });
    expect([
      sheet.getStyle(3, 1).borderBottom.style,
      sheet.getStyle(3, 1).borderBottom.color,
    ]).toEqual([1, 'black']);
  });
});
