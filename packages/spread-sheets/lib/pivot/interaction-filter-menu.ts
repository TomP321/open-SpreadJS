import type { PivotTable } from './pivot-table.ts';
import { PivotTableFieldType } from './types.ts';
import type { IPivotConditionFilterInfo } from './types.ts';
import {
  addSubmenuArrow,
  dropRow,
  ptext,
  styleDropdown,
} from './interaction-dropdown-dom.ts';
import { openMoreSortDialog } from './interaction-sort-dialog.ts';

/** [resource key, built-in English caption, condition operator code]. */
const CAPTION_OPERATORS: [string, string, number][] = [
  ['equals', 'Equals', 0],
  ['doesNotEqual', 'Does Not Equal', 1],
  ['beginsWith', 'Begins With', 2],
  ['doesNotBeginWith', 'Does Not Begin With', 3],
  ['endsWith', 'Ends With', 4],
  ['doesNotEndWith', 'Does Not End With', 5],
  ['contains', 'Contains', 6],
  ['doesNotContain', 'Does Not Contain', 7],
];
const VALUE_OPERATORS: [string, string, number][] = [
  ['equals', 'Equals', 0],
  ['doesNotEqual', 'Does Not Equal', 1],
  ['greaterThan', 'Greater Than', 2],
  ['greaterThanOrEqual', 'Greater Than Or Equal To', 3],
  ['lessThan', 'Less Than', 4],
  ['lessThanOrEqual', 'Less Than Or Equal To', 5],
  ['between', 'Between', 6],
  ['notBetween', 'Not Between', 7],
];

export function addFilterMenu(
  table: PivotTable,
  panel: HTMLElement,
  host: HTMLElement,
  select: HTMLSelectElement,
): () => void {
  let openSub: HTMLElement | null = null;
  const addRow = (
    text: string,
    icon: string | undefined,
    indent: number,
    handler: (() => void) | null,
  ): HTMLDivElement => {
    const row = dropRow(text, { disabled: !handler, icon, indent });
    if (handler) row.addEventListener('click', handler);
    panel.append(row);
    return row;
  };
  addRow(ptext('sortAsc', 'Sort A to Z'), 'A\u2193', 0, () => {
    table.sort(select.value, { sortType: 0 /* asc */ });
    panel.remove();
  });
  addRow(ptext('sortDesc', 'Sort Z to A'), 'Z\u2191', 0, () => {
    table.sort(select.value, { sortType: 1 /* desc */ });
    panel.remove();
  });
  addRow(ptext('moreSort', 'More Sort Options...'), undefined, 1, () =>
    openMoreSortDialog(table, select.value, panel, host),
  );
  const hasFilter = (name: string): boolean => {
    // Read the optional text item of a legacy label-filter payload.
    const label = table.labelFilter(name) as
      { textItem?: { isAll: boolean } } | undefined;
    const value = table.valueFilter(name);
    return !!(label && label.textItem && !label.textItem.isAll) || !!value;
  };
  const clearRow = addRow(
    ptext('clearFilterFrom', 'Clear Filter From "{0}"', select.value),
    '⧩',
    1,
    () => {
      if (!hasFilter(select.value)) return;
      table.labelFilter(select.value, null);
      table.valueFilter(select.value, null);
      panel.remove();
    },
  );
  const refreshClear = (): void => {
    const on = hasFilter(select.value);
    clearRow.style.color = on ? '#333' : '#a6a6a6';
    clearRow.style.cursor = on ? 'pointer' : 'default';
  };
  const labelRow = addRow(
    ptext('labelFilters', 'Label Filters'),
    undefined,
    1,
    null,
  );
  addSubmenuArrow(labelRow);
  const valueRow = addRow(
    ptext('valueFilters', 'Value Filters'),
    undefined,
    1,
    null,
  );
  addSubmenuArrow(valueRow);
  const submenuFor =
    (kind: 'label' | 'value'): (() => void) =>
    () => {
      openSub?.remove();
      const submenu = document.createElement('div');
      submenu.className = 'gc-pivot-filter-submenu sheetsmith-pivot-filter';
      styleDropdown(submenu);
      submenu.style.left = `${panel.offsetWidth - 6}px`;
      submenu.style.top = `${(kind === 'label' ? labelRow : valueRow).offsetTop}px`;
      for (const [opKey, caption, op] of kind === 'label'
        ? CAPTION_OPERATORS
        : VALUE_OPERATORS) {
        const text = ptext(`operator.${opKey}`, caption);
        const row = dropRow(text, {});
        row.addEventListener('click', () => {
          const value = window.prompt(
            ptext('enterValue', '{0} — enter value:', text),
            kind === 'value' ? '100' : 'Mom',
          );
          if (value === null) return;
          if (kind === 'label') {
            // Caption menu passes the unwrapped legacy condition, not the declared wrapper.
            table.labelFilter(select.value, {
              conType: 1 /* caption */,
              val: [value],
              operator: op,
            } as unknown as IPivotConditionFilterInfo);
          } else {
            const valueFields = table.getFieldsByArea(
              PivotTableFieldType.valueField,
            );
            // A value field may be absent; keep the existing payload including an undefined name.
            table.valueFilter(select.value, {
              conditionByName: valueFields[0]?.fieldName,
              condition: {
                conType: 2 /* value */,
                val: [Number(value)],
                operator: op,
              },
            } as IPivotConditionFilterInfo);
          }
          panel.remove();
        });
        submenu.append(row);
      }
      panel.append(submenu);
      openSub = submenu;
    };
  labelRow.addEventListener('mouseenter', submenuFor('label'));
  valueRow.addEventListener('mouseenter', submenuFor('value'));
  return refreshClear;
}
