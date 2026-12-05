import type { DesignerApi as Designer } from '../../designer-api.ts';
import { internals } from '../../core-internals.ts';
import { activeRanges, activeSheet } from '../base.ts';

/* Trial border styles (TASK 75): thin = 1, thick = 5, double = 6, while No Border clears the four
 * border properties to null. TASK 157 re-measured the colour half: the trial writes real
 * `LineBorder` instances whose `color` reads back `black` (see applyBorder). */
export function applyBorder(d: Designer, kind: string): void {
  const sheet = activeSheet(d);
  // TASK 157 (`.probe/t157/k1f-border-dump.mjs`, all 13 Border commands measured over a 3x4
  // selection on the 19.2.5 trial): the trial builds a real `LineBorder` whose colour is the
  // constructor default `black` — `getStyle(r, c).borderBottom.color()` reads back `'black'` for
  // every command (thin 1, thick 5, double 6) — while the workbook JSON still writes the bare
  // `{style: n}` (LineBorder.toJSON drops the default colour, and the trial reports the same).
  const LineBorder = d.gc.Spread.Sheets.LineBorder;
  const border = (style: number) => new LineBorder('black', style);
  /* Trial (TASK 75 r3, 13-command probe matrix over a 3x4 selection): every border
   * command touches only the EDGE cells of the range — the bottom/top row, the left/
   * right column, the outline (outer sides only) or every side of every cell
   * (All Borders). The big `border` button defaults to the thin bottom border
   * (dispatched as `bottomBorder` by the command table). */
  type Side = [
    property: string,
    value: number | null,
    where:
      | 'top'
      | 'bottom'
      | 'left'
      | 'right'
      | 'all'
      | 'outline-top'
      | 'outline-bottom'
      | 'outline-left'
      | 'outline-right',
  ];
  let sides: Side[] = [];
  switch (kind) {
    case 'bottomBorder':
      sides = [['borderBottom', 1, 'bottom']];
      break;
    case 'topBorder':
      sides = [['borderTop', 1, 'top']];
      break;
    case 'leftBorder':
      sides = [['borderLeft', 1, 'left']];
      break;
    case 'rightBorder':
      sides = [['borderRight', 1, 'right']];
      break;
    case 'allBorder':
      sides = [
        ['borderLeft', 1, 'all'],
        ['borderTop', 1, 'all'],
        ['borderRight', 1, 'all'],
        ['borderBottom', 1, 'all'],
      ];
      break;
    case 'outsideBorder':
      sides = [
        ['borderLeft', 1, 'outline-left'],
        ['borderTop', 1, 'outline-top'],
        ['borderRight', 1, 'outline-right'],
        ['borderBottom', 1, 'outline-bottom'],
      ];
      break;
    case 'thickBoxBorder':
      sides = [
        ['borderLeft', 5, 'outline-left'],
        ['borderTop', 5, 'outline-top'],
        ['borderRight', 5, 'outline-right'],
        ['borderBottom', 5, 'outline-bottom'],
      ];
      break;
    case 'bottomDoubleBorder':
      sides = [['borderBottom', 6, 'bottom']];
      break;
    case 'thickBottomBorder':
      sides = [['borderBottom', 5, 'bottom']];
      break;
    case 'topBottomBorder':
      sides = [
        ['borderTop', 1, 'top'],
        ['borderBottom', 1, 'bottom'],
      ];
      break;
    case 'topThickBottomBorder':
      sides = [
        ['borderTop', 1, 'top'],
        ['borderBottom', 5, 'bottom'],
      ];
      break;
    case 'topDoubleBottomBorder':
      sides = [
        ['borderTop', 1, 'top'],
        ['borderBottom', 6, 'bottom'],
      ];
      break;
    case 'noBorder':
      sides = [
        ['borderLeft', null, 'all'],
        ['borderTop', null, 'all'],
        ['borderRight', null, 'all'],
        ['borderBottom', null, 'all'],
        // Trial (TASK 75 sweep): No Border also materialises the diagonals as null.
        ['diagonalDown', null, 'all'],
        ['diagonalUp', null, 'all'],
      ];
      break;
    default:
      return;
  }
  for (const range of activeRanges(sheet)) {
    const r = Math.max(0, range.row),
      c = Math.max(0, range.col);
    const rowCount = Math.max(1, range.rowCount),
      colCount = Math.max(1, range.colCount);
    for (let i = 0; i < rowCount; i++)
      for (let j = 0; j < colCount; j++) {
        const top = i === 0,
          bottom = i === rowCount - 1,
          left = j === 0,
          right = j === colCount - 1;
        for (const [property, value, where] of sides) {
          const hits =
            where === 'all' ||
            (where === 'top' && top) ||
            (where === 'bottom' && bottom) ||
            (where === 'left' && left) ||
            (where === 'right' && right) ||
            (where === 'outline-top' && top) ||
            (where === 'outline-bottom' && bottom) ||
            (where === 'outline-left' && left) ||
            (where === 'outline-right' && right);
          if (hits)
            internals(sheet)._setStyleProperty(
              r + i,
              c + j,
              property,
              value === null ? null : border(value),
            );
        }
      }
  }
  d.invalidate();
}
