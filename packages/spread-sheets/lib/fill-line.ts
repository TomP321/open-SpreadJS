import { adjustFormula } from './range.ts';
import type { Worksheet } from './worksheet.ts';
import { mod } from './fill-calendar.ts';
import { detectSeries } from './fill-series.ts';

/**
 * Fills one start line (a column when axis is 0, a row when axis is 1) along the axis.
 * `lineIndex` is the fixed coordinate (column or row), `startEdge` the axis position of
 * the first start cell; `wholeLo`/`wholeHi` bound the fill range along the axis.
 *
 * TASK 155 item 4 — the trial's destination geometry (probes `.probe/t155/g-trial.json` `g1..g9`,
 * `d-trial.json` `mon_start*`/`jan_col_start2`, `f-trial.json` `d1..d13`, `p-round4.json` `p1..p13`):
 *  - the number of cells to fill is `whole range length − overlap with the start block`, and they
 *    are laid out next to the start block, SPILLING past the whole range when they do not fit in
 *    it: `g3` (start row 5, whole rows 3..7) fills FOUR cells upward — rows 4,3,2,1 — leaving
 *    rows 6,7 of the range empty;
 *  - the side is GEOMETRY, not the `direction` option: the line runs backwards (up / left) whenever
 *    the whole range pokes past the start block on that side, and forwards otherwise. `d1`
 *    (start row 1, whole rows 1..5, direction up) and `d2` (the same with direction down) both fill
 *    DOWNWARD, `d3` (start row 2, whole rows 0..4, up) and `d4` (the same, down) both run upward and
 *    both throw — `direction` only picks the axis (see the axis check above);
 *  - walking past the sheet throws with the trial's wording, while the header slot (-1) is walked
 *    over without writing: `g5` (6 cells up from row 5) fills rows 4..0 and stops at -1, `g4`
 *    (8 cells up from row 5) throws `Invalid to row index: -2 (must be between -1 and 199)`,
 *    `jan_col_start2` throws `Invalid to column index: -2 (must be between -1 and 19)`.
 */
export function fillLine(
  sheet: Worksheet,
  lineIndex: number,
  startEdge: number,
  axis: 0 | 1,
  lineLength: number,
  wholeLo: number,
  wholeHi: number,
  fillType: number,
): void {
  const at = (pos: number): [number, number] =>
    axis === 0 ? [pos, lineIndex] : [lineIndex, pos];
  const values: unknown[] = [];
  const formulas: (string | undefined)[] = [];
  for (let i = 0; i < lineLength; i++) {
    const [r, c] = at(startEdge + i);
    values.push(sheet.getValue(r, c));
    const formula = sheet.getFormula(r, c);
    formulas.push(
      typeof formula === 'string' && formula.length ? formula : undefined,
    );
  }
  const hasFormula = formulas.some((f) => f !== undefined);
  const plain = values.filter((_, i) => formulas[i] === undefined);
  const detected = detectSeries(hasFormula ? plain : values, fillType);
  const bottomExclusive = startEdge + lineLength;

  const overlap =
    Math.min(wholeHi, bottomExclusive - 1) - Math.max(wholeLo, startEdge) + 1;
  const count = wholeHi - wholeLo + 1 - Math.max(0, overlap);
  if (count <= 0) return;
  // The side is geometry, not the `direction` option (see the probe list above): the line runs
  // backwards whenever the whole range pokes past the start block on the backwards side.
  const forward = startEdge - wholeLo <= 0;
  const limit = axis === 0 ? sheet.getRowCount() : sheet.getColumnCount();

  const put = (pos: number): void => {
    const [r, c] = at(pos);
    if (hasFormula && fillType !== 0 && fillType !== 3) {
      // Formula lines: replicate formula cells with relative shifts (trial-verified);
      // plain cells advance by (lineLength - 1) per full repeat of the block.
      const d = forward ? pos - bottomExclusive : startEdge - 1 - pos;
      if (d < 0) return;
      const offset = forward
        ? mod(d, lineLength)
        : lineLength - 1 - mod(d, lineLength);
      const repeat = Math.floor(d / lineLength) + 1;
      const formula = formulas[offset];
      if (formula !== undefined) {
        const shift = pos - (startEdge + offset);
        sheet.setFormula(
          r,
          c,
          adjustFormula(
            formula,
            axis === 0 ? shift : 0,
            axis === 0 ? 0 : shift,
          ),
        );
        return;
      }
      const base = values[offset];
      if (typeof base === 'number')
        sheet.setValue(
          r,
          c,
          base + (forward ? 1 : -1) * (lineLength - 1) * repeat,
        );
      else sheet.setValue(r, c, base);
      return;
    }
    if (!detected) return;
    const value = detected.at(pos - startEdge);
    if (value !== undefined) sheet.setValue(r, c, value);
  };

  for (let i = 0; i < count; i++) {
    const pos = forward ? bottomExclusive + i : startEdge - 1 - i;
    if (pos > limit - 1 || pos < -1)
      throw new Error(
        `Invalid to ${axis === 0 ? 'row' : 'column'} index: ${pos} (must be between -1 and ${limit - 1}).`,
      );
    if (pos < 0) continue; // the header slot (-1): the trial walks over it without writing
    put(pos);
  }
}
