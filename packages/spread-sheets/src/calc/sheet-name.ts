/*
 * Sheet-name quoting for formula references (TASK 157 item 2).
 *
 * Measured on the 19.2.5 trial by renaming a sheet and reading a reference back through the
 * public API (`setFormula("='<name>'!A1")` + `getFormula`; batteries `.probe/t157/k3h-…mjs`
 * to `k4j-quoting-clean.mjs`, 646 names, `.probe/t157/fit-report.json`). The trial keeps a name
 * unquoted only when it is an ordinary identifier that cannot be read as a reference token:
 *
 * - A1-style: 1-3 column letters (a real column, at most XFD) + 1-6 row digits (`Q7`, `AAA1`,
 *   `c1`, `XFD1` quoted; `Sheet1`, `Total7`, `ABCD1`, `XFE1`, `A1a1`, `A1E5` not). A 7-digit row
 *   counts only up to the real row limit (`A1000000` quoted, `A1048577` not).
 * - One wildcard letter in the column: `A_1`, `AB_9`, `_A1` keep the reference shape while the
 *   expanded column stays real (`ZZ_9`, `ZA_1`, `AAA_1`, `A_1_1` do not).
 * - A bare number is quoted (`1`, `9999`, `123456789`), with a leading wildcard underscore up to
 *   6 digits (`_1`, `_9999` but not `_1048577`), with digit groups joined by underscores
 *   (`1_`, `1__1`, `A__1`), but not with a trailing one after a plain digit (`A1_`, `AB1_`).
 * - R1C1-style: `R` + digits (any length: `R12345678901`), `RC…` with a digit, `R1C…`
 *   (`R1C`, `R1C1`, `R1C12_1`) and `R_1` are quoted; `R_1C1`, `R_1_1`, `R_1C_1` and a letter
 *   straight after `RC` (`RCA`, `RcA`, `RCC`, `RCRC`, `RC_`) are not. `C` + digits is quoted like
 *   the A1 test (`C1`, `C1a1`, `C1C1` quoted, `C1RC1`, `CCCC1`, `C_RC` not).
 * - A trailing dot always forces quotes (`Sheet.`, `A.`); an inner dot quotes only when the part
 *   before it is reference-like (`A1.A2`, `A1.B2`). Space, `-`, a leading digit and every other
 *   character outside `[A-Za-z0-9_.]` force quotes.
 *
 * Known residual (encoded in packages/spread-sheets/test/task157-sheet-name.test.ts): names that
 * mix an R-prefix with several underscore digit groups (`R1_1_1`, `R1C1_1_1`, `R1C1C1`) or a
 * letter between `R` and digits (`RA1` quoted, `RZ1` not) follow further trial quirks we do not
 * reproduce; no realistic sheet name uses those shapes.
 */
/* columnIndex also lives in calc/lexer.ts; it is re-implemented here (7 lines) so that the
 * import graph stays acyclic — lexer.ts imports needsSheetQuotes for its reference rendering. */
function columnIndex(letters: string): number {
  let col = 0;
  for (const ch of letters.toUpperCase()) {
    col = col * 26 + ch.charCodeAt(0) - 64;
    if (col > 16384) return -1; // beyond XFD
  }
  return col - 1;
}

const MAX_ROW = 1048576;
const LETTER = '[A-Za-z]';

/** `letters` (+ an optional wildcard letter) with `row` digits is a real A1 reference. */
function a1Shape(letters: string, row: string, wildcard: boolean): boolean {
  if (!letters || letters.length > (wildcard ? 2 : 3)) return false;
  if (columnIndex(letters) < 0) return false;
  if (wildcard && columnIndex(`${letters}Z`) < 0) return false; // the wildcard expands to a real last letter
  if (row.length > (wildcard ? 6 : 7)) return false;
  if (row.length === 7 && Number(row) > MAX_ROW) return false;
  return true;
}

const NUMBER = /^[0-9]{1,9}$/; // a bare number literal
const NUMBER_LEADING_WILDCARD = /^_[0-9]{1,6}$/; // `_1`, `_9999`
const NUMBER_GROUPS = /^[0-9]+(?:_[0-9]+)+$/; // `1_`, `1__1`, `A__1` via the column check below
const COLUMN_PLAIN = new RegExp(`^(${LETTER}{1,3})([0-9]{1,9})$`);
const COLUMN_WILDCARD = new RegExp(`^(${LETTER}{1,2})_([0-9]{1,9})$`); // `A_1`, `AB_9`
const COLUMN_LEADING_WILDCARD = new RegExp(`^_(${LETTER})([0-9]{1,9})$`); // `_A1`, not `_AB1`
const LETTER_GROUPS = /^[A-Za-z]+_[A-Za-z]/; // , , : a letter after the underscore is not a wildcard

/** A1-style test for a name without any R1C1 meaning. */
function a1Like(name: string): boolean {
  if (NUMBER.test(name) || NUMBER_LEADING_WILDCARD.test(name)) return true;
  if (NUMBER_GROUPS.test(name)) return true;
  const plain = COLUMN_PLAIN.exec(name);
  if (plain) return a1Shape(plain[1], plain[2], false);
  if (LETTER_GROUPS.test(name)) return false;
  const wildcard = COLUMN_WILDCARD.exec(name);
  if (wildcard) return a1Shape(wildcard[1], wildcard[2], true);
  const leading = COLUMN_LEADING_WILDCARD.exec(name);
  if (leading) return a1Shape(leading[1], leading[2], true);
  if (/^A__?[0-9]+$/.test(name)) return true; // `A__1` (trial-measured letter form)
  return false;
}

const R_ANY_DIGITS = /^R[0-9]/i; // `R1`, `R1A`, `R12345678901`, `R1_1`, `R1R1`
const R_UNDERSCORE_COLUMN = /^R_[A-Za-z][0-9]+$/i; // `R_1C1`-style wildcard column (`r_c1`)
const R_RC_WITH_DIGITS = /^RC[0-9]/i; // `RC1`, `RC1A`, `RC1RC1`, `RC_1`? no: `_` first
const R_RC_UNDERSCORE = /^RC_[0-9]+$/i; // `RC_1` (not `RC_1_1`, not `RC_`)
const R_ROW_TRAILING_C = /^R[0-9]+C$/i; // `R1C`, `R12C`
const R_COLUMN_WILDCARD = /^R_[0-9]+$/i; // `R_1`, `R_2` (not `R_1_1`, not `R_1C1`)
const R_C_WITH_DIGITS = /^R[0-9]+C[0-9]/i; // `R1C1`, `R12C3`, `R1C12_1`
const C_ANY_DIGITS = /^C[0-9]/i; // the trial's C-column shorthand: `C1`, `C1a1`, `C1C1`

/** True when the trial writes this sheet name inside single quotes in a reference. */
export function needsSheetQuotes(name: string): boolean {
  if (!/^[A-Za-z_][A-Za-z0-9_.]*$/.test(name)) return true; // space, `-`, leading digit, …
  if (name.endsWith('.')) return true; // `Sheet.`, `A.` (trial-measured)
  if (name.includes('.')) {
    const dot = name.indexOf('.');
    const head = name.slice(0, dot), tail = name.slice(dot + 1);
    if (!head || tail.includes('.') || !/^[A-Za-z0-9_]*$/.test(tail)) return false;
    return needsSheetQuotes(head); // `A1.A2`, `A1.B2` follow their head
  }
  if (name === 'R' || name === 'C') return true;
  if (R_ANY_DIGITS.test(name) || R_RC_WITH_DIGITS.test(name) || R_RC_UNDERSCORE.test(name) || R_ROW_TRAILING_C.test(name) || R_C_WITH_DIGITS.test(name)) return true;
  if (/^RC$/i.test(name)) return true;
  if (R_COLUMN_WILDCARD.test(name) && !name.toUpperCase().includes('C')) return true;
  if (R_UNDERSCORE_COLUMN.test(name)) return true;
  if (C_ANY_DIGITS.test(name)) return true;
  return a1Like(name);
}
