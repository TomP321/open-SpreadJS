import type { IPivotTableOption } from './types.ts';
const OPTION_FLAGS: [string, keyof IPivotTableOption][] = [
  ['multipleFieldFilters', 'allowMultipleFiltersPerField'],
  ['showRowHeaders', 'showRowHeader'],
  ['showColHeaders', 'showColumnHeader'],
  ['showRowStripes', 'bandRows'],
  ['showColStripes', 'bandColumns'],
  ['showFilter', 'showFilter'],
  ['showDrill', 'showDrill'],
  ['showMissing', 'showMissing'],
  ['showToolTip', 'showToolTip'],
  ['fillDownLabels', 'fillDownLabels'],
  ['mergeItem', 'mergeItem'],
  ['showHeaders', 'showHeaders'],
  ['showError', 'isShowErrorValue'],
  ['enableDataValueEditing', 'enableDataValueEditing'],
];

export function entryToOptions(
  entry: Record<string, unknown>,
): IPivotTableOption {
  const options: Record<string, unknown> = {};
  for (const [from, to] of OPTION_FLAGS)
    if (typeof entry[from] === 'boolean') options[to] = entry[from];
  if (typeof entry.showMissing === 'boolean')
    options.showMissing = entry.showMissing;
  if (typeof entry.missingCaption === 'string')
    options.missingCaption = entry.missingCaption;
  if (typeof entry.pageWrap === 'number')
    options.reportFilterFieldsPerColumn = entry.pageWrap;
  if (entry.pageOverThenDown !== undefined)
    options.displayFieldsInPageFilterArea = entry.pageOverThenDown
      ? 1 /* overThenDown */
      : 0;
  if (
    typeof entry.rowGrandTotals === 'boolean' ||
    typeof entry.colGrandTotals === 'boolean'
  ) {
    const row = entry.rowGrandTotals !== false;
    const col = entry.colGrandTotals !== false;
    options.grandTotalPosition = (row ? 1 : 0) | (col ? 2 : 0);
  }
  // The option bag is built from mapped JSON keys and the checks above.
  return options as IPivotTableOption;
}
