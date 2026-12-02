/**
 * Validation rules of a custom name (`Worksheet.addCustomName` /
 * `Workbook.addCustomName`).
 *
 * Every rule below is what the official 19.2.5 trial answers for the same
 * public call: it rejects the name and throws `invalid custom name` for names
 * that are empty, contain a space or one of `# ( ) * + , - / : ; = [ ] ! $`,
 * start with a digit, read as an A1-style cell reference (`N1`, `C1`, `ABS1`,
 * `Z9`, `AM1`, `R1C1`-style `R1`, `R1C`, `R1C1`, `RC`, `RC1`) or are an empty
 * expression. Letters-only names (`ABS`, `ABC`, `MYA`), longer names with digits
 * (`NAME1`, `MYNAME2`, `MY2NAME`), names with `_`, `.`, `\` or `?`
 * (`UNDER_NAME`, `MY.NAME`, `MY\NAME`, `MY?NAME`), `A0` (row 0 is not a cell
 * reference) and references beyond the grid (`XFE1`, `Z9999999`) are accepted;
 * `A1_`, `A1B`, `B1A`, `C1R1`, `R1C1X`, `R2C3D4` are accepted because they do
 * not read as a reference.
 *
 * Probe: `.probe/api-sweep-probe.mjs`, reports `.probe/report-item4n.json`,
 * `.probe/report-item4o.json`, `.probe/report-item4q.json`.
 */
import { astToText, parseFormula } from './parser.js';
import { getActiveCalcLanguagePackage } from './language-packages.js';

/** First character must be a letter or an underscore; the rest of these plus `_ . ? \`. */
const CUSTOM_NAME_PATTERN = /^[A-Za-z_][A-Za-z0-9_.?\\]*$/;
/** `1-3 letters` followed by a row number: an A1-style reference. */
const CELL_REFERENCE_PATTERN = /^([A-Za-z]{1,3})([1-9][0-9]*)$/;
/** R1C1-style references: `R1`, `R1C`, `R1C1`, `RC`, `RC1`, `C1` (the last through the cell rule). */
const R1C1_REFERENCE_PATTERN = /^R([1-9][0-9]*)?C([1-9][0-9]*)?$|^R[1-9][0-9]*$|^RC[1-9][0-9]*$/;

/** `true` when the letters name a column of the grid (`AAA`..`XFD`). */
function isGridColumn(letters: string): boolean {
  const upper = letters.toUpperCase();
  return upper.length < 3 || upper <= 'XFD';
}

/** The trial's own wording for a rejected name. */
export const INVALID_CUSTOM_NAME = 'invalid custom name';
const INVALID_NAME = INVALID_CUSTOM_NAME;

/**
 * Throws `invalid custom name` the way the trial does. `formula` is the stored
 * expression; an empty one is rejected too.
 */
export function assertCustomName(name: unknown, formula: unknown): void {
  if (typeof name !== 'string' || !CUSTOM_NAME_PATTERN.test(name)) throw new Error(INVALID_NAME);
  const cellLike = CELL_REFERENCE_PATTERN.exec(name);
  if (cellLike && isGridColumn(cellLike[1]!)) throw new Error(INVALID_NAME);
  if (R1C1_REFERENCE_PATTERN.test(name.toUpperCase())) throw new Error(INVALID_NAME);
  if (typeof formula !== 'string' || formula.replace(/^=/, '').trim() === '') throw new Error(INVALID_NAME);
}

/**
 * Parses the expression of a custom name. The trial builds the expression when
 * the name is added and fails there for an expression it cannot parse
 * (`1+(`), so the failure is reported at `addCustomName` time here as well.
 * With an active calc language package the localized grammar is accepted too.
 */
export function assertNameFormula(formula: string, r1c1 = false): void {
  try {
    parseFormula(formula, { r1c1 });
  } catch {
    const language = getActiveCalcLanguagePackage();
    if (!language) throw new Error(INVALID_NAME);
    try {
      parseFormula(formula, { r1c1, language });
    } catch {
      throw new Error(INVALID_NAME);
    }
  }
}

/**
 * Canonical English form of a name expression typed in any accepted grammar
 * (TASK 89): stored name text stays invariant so `toJSON`/XLSX never carry localized
 * formulas. Unparseable text is returned unchanged (still rejected by assertNameFormula).
 * TASK 159 (trial probe `.probe/t159/w8-trial-nameform.json`): the trial always stores this
 * canonical form — `sum(...)` becomes `SUM(...)`, spaces collapse, a leading `=` is dropped — so
 * re-serialization runs even without an active language package. A sheet qualifier is also
 * resolved to the real sheet's spelling (typed `foo!a1` with a sheet `Foo` is stored `Foo!A1`;
 * trial probe `.probe/f159/nm.mjs`), a qualifier that matches no sheet keeps its typed spelling.
 */
export function normalizeNameFormula(formula: string, r1c1 = false, sheetNames?: () => string[]): string {
  const language = getActiveCalcLanguagePackage() ?? undefined;
  try {
    const ast = parseFormula(formula, { r1c1, language });
    if (sheetNames) resolveSheetSpelling(ast, sheetNames());
    return astToText(ast, { r1c1 });
  } catch {
    return formula;
  }
}

/** Rewrites every sheet qualifier of the tree (in place) to the spelling of the matching real sheet. */
function resolveSheetSpelling(node: unknown, names: string[], seen: WeakSet<object> = new WeakSet()): void {
  if (!node || typeof node !== 'object' || seen.has(node)) return;
  seen.add(node); // the parsed tree can hold cyclic engine caches
  const record = node as Record<string, unknown>;
  const kind = record.kind;
  if ((kind === 'ref' || kind === 'name') && typeof record.sheet === 'string' && !record.external) {
    const wanted = record.sheet.toLowerCase();
    const real = names.find((n) => n.toLowerCase() === wanted);
    if (real !== undefined) record.sheet = real;
  }
  for (const key of Object.keys(record)) {
    if (key === '_cache') continue;
    const child = record[key];
    if (Array.isArray(child)) for (const item of child) resolveSheetSpelling(item, names, seen);
    else if (child && typeof child === 'object') resolveSheetSpelling(child, names, seen);
  }
}
