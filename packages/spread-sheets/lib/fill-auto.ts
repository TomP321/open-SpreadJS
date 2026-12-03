/**
 * Worksheet.fillAuto (TASK 46 item 2): pattern fill over a whole range, seeded
 * from a start range. Every rule below reproduces values observed on the trial
 * through the public API (.probe/api-sweep-probe.mjs segments fa46c/fa46d/fa46e):
 *
 *  - `fillType` must be 0..4 (direction/linear/growth/date/auto); an invalid
 *    fillType (or missing options) fills nothing.
 *  - `direction` must be 0..3 (left/right/up/down); an invalid direction fills nothing.
 *  - `series` defaults to column when missing/invalid (trial: series "both" filled as column).
 *  - The whole range must overlap the start range; disjoint ranges fill nothing.
 *  - Fill cells = whole-range length minus the overlap with the start block, laid out on the
 *    chosen side next to the start block; they spill past the whole range's edge when they do not
 *    fit in it, and a side with no room inside the range makes the trial fill the opposite side
 *    instead (TASK 155 item 4, see `fillLine` below).
 *  - Plain number lines extend arithmetically (step from the first two values, +1 for a
 *    single value, step 0 constant); growth mode uses a geometric ratio; date lines
 *    extend by their day delta (+1 day for a single date); the direction/date fill types
 *    copy the line's first value; month and weekday names cycle through the calendar
 *    lists; text sharing an affix pair with trailing numbers increments the number part
 *    (zero padding preserved); any other text line repeats the start pattern.
 *  - Start cells holding formulas are replicated with relative reference shifts; plain
 *    cells in such a line advance by (lineLength - 1) per repeat
 *    (trial: [1, =A1+1] -> 1,2,2,3,3,4; [1,2,=A1+A2] -> 1,2,3,3,4,7).
 */
import { Range } from './primitives.ts';
import { adjustFormula } from './range.ts';
import type { Worksheet } from './worksheet.ts';

interface FillOptions {
  fillType?: unknown;
  series?: unknown;
  direction?: unknown;
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEK_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
// TASK 155 item 4 (probe `.probe/t155/a-before.json`, trial `fill_mon`/`fill_sat`/`fill_tue3`):
// the trial also cycles ABBREVIATED weekday names: `Mon` fills Mon, Tue, Wed, Thu, Fri, Sat, Sun,
// Mon; `Sat` continues to Sun, Mon, Tue; `Tue,Wed` continues Thu, Fri, Sat.
const WEEK_DAYS_ABBR = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const mod = (n: number, count: number): number => ((n % count) + count) % count;

/**
 * TASK 155 item 4: the calendar-name cycle shared by the `fillAuto` API detector and the UI
 * drag-fill series (`interaction.seriesValue`): month names (full and abbreviated) and weekday
 * names (full and abbreviated) continue along the calendar list in both directions.
 * Returns the list containing ALL the line values, or null.
 */
export function calendarCycle(values: unknown[]): string[] | null {
  if (!values.length || !values.every((v) => typeof v === 'string')) return null;
  const strings = values as string[];
  for (const list of [MONTH_NAMES, MONTHS_FULL, WEEK_DAYS, WEEK_DAYS_ABBR])
    if (strings.every((v) => list.includes(v))) return list;
  return null;
}

export interface Series {
  /** Value at the start-anchored index k (negative for fills above/left of the block). */
  at(k: number): unknown;
}

/** Detects the trial's fill series for one line of start cells. */
function detectSeries(values: unknown[], fillType: number): Series | null {
  const n = values.length;
  if (!n) return null;
  if (fillType === 0 || fillType === 3) {
    // direction/date types: the trial copies the line's first value everywhere.
    const first = values[0];
    return { at: () => first };
  }
  const allNumber = values.every(v => typeof v === 'number');
  if (allNumber) {
    const first = Number(values[0]);
    if (fillType === 2) {
      const ratio = n > 1 && first !== 0 ? Number(values[1]) / first : 2;
      return { at: (k) => first * Math.pow(ratio, k) };
    }
    const step = n > 1 ? Number(values[1]) - first : 1;
    return { at: (k) => first + step * k };
  }
  if (fillType === 1 || fillType === 2) return null; // forced numeric series on non-numeric lines: nothing
  const allDate = values.every(v => v instanceof Date);
  const allString = values.every(v => typeof v === 'string');
  if (allDate) {
    const first = (values[0] as Date).getTime();
    const dayMs = 86400000;
    const delta = n > 1 ? ((values[1] as Date).getTime() - first) / dayMs : 1;
    return { at: (k) => new Date(first + delta * dayMs * k) };
  }
  if (allString) {
    const strings = values as string[];
    const list = calendarCycle(strings);
    if (list) {
      const pos = list.indexOf(strings[0]!);
      return { at: (k) => list[mod(pos + k, list.length)] };
    }
    const parts = strings.map(v => /^(.*?)(\d+)(\D*)$/.exec(v));
    if (parts.every(m => !!m) && parts.every(m => m![1] === parts[0]![1] && m![3] === parts[0]![3])) {
      const base = parts[0]!;
      const step = n > 1 ? Number(parts[1]![2]) - Number(base[2]) : 1;
      const width = base[2].length;
      return {
        at: (k) => {
          const next = Number(base[2]) + step * k;
          const text = next >= 0 && width > 1 && String(next).length < width ? String(next).padStart(width, '0') : String(next);
          return `${base[1]}${text}${base[3]}`;
        },
      };
    }
    // Plain text: repeat the start pattern.
    return { at: (k) => strings[mod(k, n)] };
  }
  return null; // mixed types: the trial fills nothing
}

export function fillAuto(sheet: Worksheet, startRange: Range, wholeRange: Range, options: FillOptions): void {
  const isRange = (r: unknown): r is Range =>
    !!r && typeof (r as Range).row === 'number' && typeof (r as Range).col === 'number'
    && typeof (r as Range).rowCount === 'number' && typeof (r as Range).colCount === 'number';
  if (!isRange(startRange) || !isRange(wholeRange)) return;
  for (const r of [startRange, wholeRange])
    if (!Number.isSafeInteger(r.row) || !Number.isSafeInteger(r.col) || !Number.isSafeInteger(r.rowCount) || !Number.isSafeInteger(r.colCount)
      || r.row < 0 || r.col < 0 || r.rowCount < 1 || r.colCount < 1)
      throw new RangeError('Row, column, rowCount and colCount must be non-negative safe integers.');
  const fillType = Number(options?.fillType);
  if (![0, 1, 2, 3, 4].includes(fillType)) return; // trial: an invalid fillType fills nothing
  const direction = Number(options?.direction);
  if (![0, 1, 2, 3].includes(direction)) return; // trial: an invalid direction fills nothing
  const rowSeries = Number(options?.series) === 1; // default/invalid series behaves as column

  const overlapRow = wholeRange.row < startRange.row + startRange.rowCount && startRange.row < wholeRange.row + wholeRange.rowCount;
  const overlapCol = wholeRange.col < startRange.col + startRange.colCount && startRange.col < wholeRange.col + wholeRange.colCount;
  if (!overlapRow || !overlapCol) return; // trial: a disjoint whole range fills nothing
  /* TASK 155 item 4 (probe `.probe/t155/p-round4.json`): the start block must sit INSIDE the whole
   * range. `p10` (start rows 5..6, whole range rows 0..5 — the block pokes out of the range's far
   * edge) fills nothing on the trial even though the ranges overlap, while `p7`/`g3` (block inside)
   * fill. Containment, not mere overlap, is the trial's gate. */
  if (wholeRange.row > startRange.row || startRange.row + startRange.rowCount > wholeRange.row + wholeRange.rowCount) return;
  if (wholeRange.col > startRange.col || startRange.col + startRange.colCount > wholeRange.col + wholeRange.colCount) return;

  // fillType 0 (direction) and 3 (date): the trial copies the first start cell across
  // the entire whole range, including the start cells themselves (fa46c dateFill probe:
  // a start cell holding Jan3 became Jan2).
  if (fillType === 0 || fillType === 3) {
    const firstFormula = sheet.getFormula(startRange.row, startRange.col);
    const firstValue = sheet.getValue(startRange.row, startRange.col);
    for (let r = wholeRange.row; r < wholeRange.row + wholeRange.rowCount; r++)
      for (let c = wholeRange.col; c < wholeRange.col + wholeRange.colCount; c++) {
        if (r === startRange.row && c === startRange.col) continue;
        if (typeof firstFormula === 'string' && firstFormula.length)
          sheet.setFormula(r, c, adjustFormula(firstFormula, r - startRange.row, c - startRange.col));
        else {
          sheet.setFormula(r, c, null);
          sheet.setValue(r, c, firstValue);
        }
      }
    return;
  }

  const columnSeries = !rowSeries;
  if (columnSeries ? direction === 0 || direction === 1 : direction === 2 || direction === 3) return; // axis mismatch

  if (rowSeries) {
    const rowLo = Math.max(wholeRange.row, startRange.row);
    const rowHi = Math.min(wholeRange.row + wholeRange.rowCount - 1, startRange.row + startRange.rowCount - 1);
    for (let row = rowLo; row <= rowHi; row++)
      fillLine(sheet, row, startRange.col, 1, startRange.colCount,
        wholeRange.col, wholeRange.col + wholeRange.colCount - 1, fillType);
  } else {
    const colLo = Math.max(wholeRange.col, startRange.col);
    const colHi = Math.min(wholeRange.col + wholeRange.colCount - 1, startRange.col + startRange.colCount - 1);
    for (let col = colLo; col <= colHi; col++)
      fillLine(sheet, col, startRange.row, 0, startRange.rowCount,
        wholeRange.row, wholeRange.row + wholeRange.rowCount - 1, fillType);
  }
}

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
function fillLine(
  sheet: Worksheet,
  lineIndex: number,
  startEdge: number,
  axis: 0 | 1,
  lineLength: number,
  wholeLo: number,
  wholeHi: number,
  fillType: number,
): void {
  const at = (pos: number): [number, number] => (axis === 0 ? [pos, lineIndex] : [lineIndex, pos]);
  const values: unknown[] = [];
  const formulas: (string | undefined)[] = [];
  for (let i = 0; i < lineLength; i++) {
    const [r, c] = at(startEdge + i);
    values.push(sheet.getValue(r, c));
    const formula = sheet.getFormula(r, c);
    formulas.push(typeof formula === 'string' && formula.length ? formula : undefined);
  }
  const hasFormula = formulas.some(f => f !== undefined);
  const plain = values.filter((_, i) => formulas[i] === undefined);
  const detected = detectSeries(hasFormula ? plain : values, fillType);
  const bottomExclusive = startEdge + lineLength;

  const overlap = Math.min(wholeHi, bottomExclusive - 1) - Math.max(wholeLo, startEdge) + 1;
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
      const offset = forward ? mod(d, lineLength) : lineLength - 1 - mod(d, lineLength);
      const repeat = Math.floor(d / lineLength) + 1;
      const formula = formulas[offset];
      if (formula !== undefined) {
        const shift = pos - (startEdge + offset);
        sheet.setFormula(r, c, adjustFormula(formula, axis === 0 ? shift : 0, axis === 0 ? 0 : shift));
        return;
      }
      const base = values[offset];
      if (typeof base === 'number') sheet.setValue(r, c, base + (forward ? 1 : -1) * (lineLength - 1) * repeat);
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
      throw new Error(`Invalid to ${axis === 0 ? 'row' : 'column'} index: ${pos} (must be between -1 and ${limit - 1}).`);
    if (pos < 0) continue; // the header slot (-1): the trial walks over it without writing
    put(pos);
  }
}

/**
 * TASK 139 (`fill` command, AutoFillType.fillSeries): the linear/date/cycle series detection
 * for one start line — the same detector the `autoFill` API's FillType.linear path uses.
 */
export function detectFillSeries(values: unknown[]): Series | null {
  return detectSeries(values, 1);
}
