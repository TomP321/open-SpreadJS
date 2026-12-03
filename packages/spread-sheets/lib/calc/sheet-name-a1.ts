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
export function a1Like(name: string): boolean {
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
