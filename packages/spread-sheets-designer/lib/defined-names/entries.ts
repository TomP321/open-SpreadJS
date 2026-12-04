import type { Workbook, Worksheet } from '../core-internals.ts';

export interface DefinedNameEntry {
  id: string; text: string; value: string; name: string; scope: string; refersTo: string; comment: string; readOnly: boolean;
  /** Name created by a table rather than by the user (the trial's Table Names filter). */
  fromTable?: boolean;
}

/** Table-owned name prefixes and suffixes observed in the trial's Name Manager. */
const TABLE_NAME = /^_?wup|_filterdatabase$/i;

type NameOwner = Workbook | Worksheet;

export function definedNames(workbook: Workbook): DefinedNameEntry[] {
  const entries: DefinedNameEntry[] = [];
  const append = (owner: NameOwner, scope: string, prefix: string): void => {
    for (const info of owner.getCustomNames()) {
      const name = info.getName(), id = prefix + name;
      entries.push({
        id, text: name, value: id, name, scope,
        refersTo: `=${(info as { _formulaText?: () => string })._formulaText?.() ?? String(info.getExpression()).replace(/^=/, '')}`,
        comment: info.getComment() ?? '', readOnly: info.isReadOnly?.() ?? false,
        fromTable: TABLE_NAME.test(name),
      });
    }
  };
  append(workbook, 'Workbook', '');
  for (let i = 0; i < workbook.getSheetCount(); i++) append(workbook.getSheet(i), workbook.getSheet(i).name(), `sheet:${i}:`);
  return entries.sort((a, b) => (a.name.toLowerCase() < b.name.toLowerCase() ? -1 : a.name.toLowerCase() > b.name.toLowerCase() ? 1 : 0));
}

export function nameOwner(workbook: Workbook, scope: string): NameOwner {
  if (scope === 'Workbook') return workbook;
  for (let i = 0; i < workbook.getSheetCount(); i++) if (workbook.getSheet(i).name() === scope) return workbook.getSheet(i);
  throw new Error(`Worksheet ${scope} does not exist`);
}
