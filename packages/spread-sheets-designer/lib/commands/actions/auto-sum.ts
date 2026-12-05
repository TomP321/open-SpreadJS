import { extendView, type Worksheet } from '../../core-internals.ts';
import { selectionBounds } from '../base.ts';
import { unhandledAction } from './action-handler.ts';
import type { BuiltinAction } from './action-handler.ts';

function autoSumNames(command: string): readonly [string, string] {
  switch (command) {
    case 'average':
      return ['AVERAGE', 'Average'];
    case 'max':
      return ['MAX', 'Max'];
    case 'min':
      return ['MIN', 'Min'];
    case 'countNumbers':
      return ['COUNT', 'Count'];
    default:
      return ['SUM', 'Sum'];
  }
}

interface AutoSumView {
  _view?: () =>
    | {
        interaction?: {
          insertAutoSumChord?: (fn: string, allowLeftRun?: boolean) => void;
        };
      }
    | undefined;
}

export const applyAutoSumCommands: BuiltinAction = (
  _d,
  name,
  _args,
  sheet,
  _value,
) => {
  switch (name) {
    /* Trial (TASK 75 probe): the AutoSum family does not write a formula through
     * `execute` — it collapses the selection to its top-left cell (the inline sum
     * helper stays pending until Enter, which our harness does not press). */
    case 'editingAutoSum':
    case 'formulaAutoSum':
    case 'sum':
    case 'average':
    case 'countNumbers':
    case 'max':
    case 'min': {
      /* Trial (TASK 75 r3, 8-case probe): the AutoSum family inserts the function over
       * the numeric run ABOVE/LEFT of the selection's last cell — a 4x1 empty column
       * selection gets SUM(G2:G4) in G5, a 1x4 row selection SUM(B7:D7) in E7, and a
       * square selection gets the row sums in the column to the right PLUS the column
       * sums in the row below (corner last, summing the new sums). A single-cell or
       * data-inside selection inserts nothing, and the selection is never collapsed. */
      /* TASK 157 item 4 (`.probe/t157/k25-autosum.mjs`): the trial types the TITLE-cased function
       * into the cell editor/bar (`=Sum(B1:B12)`, `=Average(...)`, `=Max(...)`, `=Min(...)`) while
       * the committed formula stores the canonical upper case (`SUM(B1:B12)`). Alt+= is the
       * exception: the trial types `=SUM(B1:B12)` there (`.probe/t157/k13-altsum.mjs`). */
      const [fn, fnLabel] = autoSumNames(name);
      const bounds = selectionBounds(sheet);
      const letters = (index: number): string => {
        let out = '';
        let value = index + 1;
        while (value > 0) {
          const mod = (value - 1) % 26;
          out = String.fromCharCode(65 + mod) + out;
          value = Math.floor((value - 1) / 26);
        }
        return out;
      };
      const a1 = (row: number, col: number): string =>
        `${letters(col)}${row + 1}`;
      const put = (
        row: number,
        col: number,
        from: [number, number][],
        to: [number, number][],
      ): void =>
        sheet.setFormula(
          row,
          col,
          `=${fn}(${a1(from[0][0], from[0][1])}:${a1(to[to.length - 1][0], to[to.length - 1][1])})`,
        );
      const { row, col, rowCount, colCount } = bounds;
      // TASK 108 (trial probe on `?side=official`): the result cell is the selection's EMPTY
      // tail cell when it has none (`B2:B6` with B6 empty → B6 = SUM(B2:B5)); with a fully
      // filled band the trial writes just OUTSIDE the selection over the whole band
      // (`B2:B5` data → B6 = SUM(B2:B5)) and never overwrites data.
      const isEmpty = (r: number, c: number): boolean => {
        const value = sheet.getValue(r, c);
        return value === null || value === undefined || value === '';
      };
      // TASK 108 (trial probe): a SINGLE empty cell gets the function over the numeric
      // run ABOVE it (F6 below F2:F5 → `=AVERAGE(F2:F5)`), else over the run to its LEFT;
      // an empty cell without either run, or a non-empty cell, stays untouched (the
      // TASK 75 probe's "single-cell or data-inside selection inserts nothing").
      if (rowCount === 1 && colCount === 1) {
        if (!isEmpty(row, col)) return;
        /* TASK 157 item 4 (`.probe/t157/k12-autosum.mjs`, `.probe/t157/k13-altsum.mjs`): the trial's
         * ribbon AutoSum on a single EMPTY cell does not commit either - it types the function into
         * the cell editor (bar `=Sum(B1:B12)`, the cell stays empty until Enter). Route the live-UI
         * case through the core chord (which reproduces that); the headless command path keeps
         * writing the formula (TASK 75/108 measurements). */
        const view = extendView<AutoSumView, Worksheet>(sheet)._view?.();
        if (view?.interaction?.insertAutoSumChord) {
          view.interaction.insertAutoSumChord(fnLabel, true);
          return;
        }
        const isNumber = (r: number, c: number): boolean =>
          typeof sheet.getValue(r, c) === 'number';
        let up = 0;
        while (row - 1 - up >= 0 && isNumber(row - 1 - up, col)) up++;
        if (up > 0) {
          put(row, col, [[row - up, col]], [[row - 1, col]]);
          return;
        }
        let left = 0;
        while (col - 1 - left >= 0 && isNumber(row, col - 1 - left)) left++;
        if (left > 0) put(row, col, [[row, col - left]], [[row, col - 1]]);
        return;
      }
      if (rowCount > 1 && colCount === 1) {
        const last = row + rowCount - 1;
        if (isEmpty(last, col)) put(last, col, [[row, col]], [[last - 1, col]]);
        else put(last + 1, col, [[row, col]], [[last, col]]);
      } else if (colCount > 1 && rowCount === 1) {
        const last = col + colCount - 1;
        if (isEmpty(row, last)) put(row, last, [[row, col]], [[row, last - 1]]);
        else put(row, last + 1, [[row, col]], [[row, last]]);
      } else {
        /* TASK 135 battery (editingAutoSum/formulaAutoSum/average/max/min/countNumbers
         * wb paths): a fully filled block gets the COLUMN sums in the row below only
         * (`SUM(A1:A5)`… shared across A6:C6) — no row sums on the right, no corner.
         * (The TASK 75 r3 "right + corner" reading came from a different selection.) */
        for (let c = col; c < col + colCount; c++)
          put(row + rowCount, c, [[row, c]], [[row + rowCount - 1, c]]);
      }
      return;
    }
    default:
      return unhandledAction;
  }
};
