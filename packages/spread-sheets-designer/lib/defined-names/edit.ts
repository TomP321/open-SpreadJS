import type { Workbook } from '../core-internals.ts';
import { definedNames, nameOwner } from './entries.ts';

/** Excel-style sheet-reference quoting for formula text. TASK 159 trial probe
 *  (`.probe/t159/w6-fnbattery.json` `prefill`, both sides): a plain identifier stays bare
 *  (`Sheet1!$A$1`, `Data2!$A$1`), but a name that looks like a CELL REFERENCE (`F159`) or
 *  contains other characters (`My Data`) is single-quoted (`'F159'!$A$1`). */
export function quoteSheetRef(name: string): string {
  const bare =
    /^[A-Za-z_][A-Za-z0-9_.]*$/.test(name) &&
    !/^[A-Za-z]{1,3}[1-9][0-9]*$/.test(name);
  return bare ? name : `'${name.replace(/'/g, "''")}'`;
}

export function validDefinedName(name: string): boolean {
  if (
    name.length > 255 ||
    !/^[\p{L}_\\][\p{L}\p{N}_.\\]*$/u.test(name) ||
    /^[rc]$/i.test(name) ||
    /^r\d+c\d+$/i.test(name)
  )
    return false;
  const cell = /^([a-z]{1,3})([1-9]\d*)$/i.exec(name);
  if (!cell) return true;
  let column = 0;
  for (const letter of cell[1]!.toUpperCase())
    column = column * 26 + letter.charCodeAt(0) - 64;
  return column > 16384 || Number(cell[2]) > 1048576;
}
/* TASK 149 (ex/new-name dup-name/bad-name/empty-name/bad-ref-ok, official): the trial's New Name
 * validation — exact texts and boxes; a bad Refer to is NOT validated (probed: an unparseable
 * reference closes the dialog and stores nothing). Each error carries a `messageKey` so the
 * Designer shows the localized resource text in a 'SpreadJS Designer' box. */
function nameError(key: string, text: string): Error {
  const error: Error & { messageKey?: string } = new Error(text);
  error.messageKey = key;
  return error;
}
export function validateDefinedName(
  workbook: Workbook,
  data: Record<string, unknown>,
  previousId?: string,
): void {
  const name = String(data.name ?? '').trim(),
    scope = String(data.scope ?? 'Workbook'),
    formula = String(data.refersTo ?? '').trim();
  if (!name)
    throw nameError('nameNotValid', 'The name you entered is not valid.');
  if (!validDefinedName(name))
    throw nameError(
      'nameNotValidOrConflict',
      'The name you entered is not valid (wrong syntax or conflict with an existing name).',
    );
  if (!formula || formula === '=')
    throw nameError('enterReferenceOrFormula', 'Enter a reference or formula.');
  const entries = definedNames(workbook),
    previous = entries.find((item) => item.id === previousId);
  if (previous?.readOnly) throw new Error('This name is read-only.');
  if (
    entries.some(
      (item) =>
        item.id !== previousId &&
        item.scope === scope &&
        item.name.toLowerCase() === name.toLowerCase(),
    )
  )
    throw nameError(
      'nameAlreadyExists',
      'The name you entered already exists. Enter a unique name.',
    );
  nameOwner(workbook, scope);
}
/** TASK 146 battery (functions/defineName): a new name anchors to the selection's top-left cell —
 *  the trial stores `{row:1, col:1}` for a name defined with B2 selected, not `0,0`. */
export function saveDefinedName(
  workbook: Workbook,
  data: Record<string, unknown>,
  previousId?: string,
  base?: { row: number; col: number },
): void {
  validateDefinedName(workbook, data, previousId);
  const name = String(data.name ?? '').trim(),
    scope = String(data.scope ?? 'Workbook'),
    formula = String(data.refersTo ?? '').trim();
  const previous = definedNames(workbook).find(
    (item) => item.id === previousId,
  );
  const owner = nameOwner(workbook, scope);
  if (previous && previous.scope === scope) {
    const info = owner.getCustomName(previous.name);
    info.set(
      name,
      formula.replace(/^=/, ''),
      info.getRow(),
      info.getColumn(),
      String(data.comment ?? ''),
    );
  } else {
    owner.addCustomName(
      name,
      formula,
      base?.row ?? 0,
      base?.col ?? 0,
      String(data.comment ?? ''),
    );
    if (previous)
      nameOwner(workbook, previous.scope).removeCustomName(previous.name);
  }
}
export function deleteDefinedName(workbook: Workbook, id: string): void {
  const entry = definedNames(workbook).find((item) => item.id === id);
  if (!entry || entry.readOnly) return;
  nameOwner(workbook, entry.scope).removeCustomName(entry.name);
}
