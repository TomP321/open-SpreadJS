import type { DefinedNameEntry } from './entries.ts';

/** The trial's `Filter with:` list, in menu order, as `[stable value, label]`. */
export const nameFilters: [value: string, label: string][] = [
  ['Clear', 'Clear Filter'],
  ['Workbook', 'Name Scoped to Workbook'],
  ['Worksheet', 'Name Scoped to Worksheet'],
  ['Errors', 'Name With Errors'],
  ['NoErrors', 'Name Without Errors'],
  ['Defined', 'Defined Names'],
  ['Tables', 'Table Names'],
];
/** Trial label of a `Filter with:` choice; both the short value and the label are accepted. */
export function nameFilterLabel(choice: string): string {
  return (
    nameFilters.find(
      ([value, label]) => value === choice || label === choice,
    )?.[1] ?? choice
  );
}

/** Filter predicate of the trial's `Filter with:` combo. */
export function matchNameFilter(
  entry: DefinedNameEntry,
  filter: string,
  value: string,
): boolean {
  switch (nameFilterLabel(filter)) {
    case '':
    case 'Filter':
    case 'Clear Filter':
      return true;
    case 'Name Scoped to Workbook':
      return entry.scope === 'Workbook';
    case 'Name Scoped to Worksheet':
      return entry.scope !== 'Workbook';
    case 'Name With Errors':
      return value.startsWith('#');
    case 'Name Without Errors':
      return !value.startsWith('#');
    case 'Defined Names':
      return !entry.fromTable && !value.startsWith('#');
    case 'Table Names':
      return !!entry.fromTable;
    default:
      return true;
  }
}
