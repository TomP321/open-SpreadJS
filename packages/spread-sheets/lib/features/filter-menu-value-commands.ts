import type { RowFilterBase } from './filters.ts';
import { Range } from '../primitives.ts';
import { Condition } from './conditions.ts';
import {
  ftext,
  filterChoices,
  dynamicDateCondition,
  averageCondition,
  predefinedOperator,
} from './filter-menu-conditions.ts';
import { top10Dialog } from './filter-menu-top10-dialog.ts';
import { customFilterDialog } from './filter-menu-custom-dialog.ts';
import { attachPeriodFlyout } from './filter-menu-period.ts';
import type { filterMenuControls } from './filter-menu-controls.ts';

export function addFilterValueCommands(
  root: HTMLElement,
  filter: RowFilterBase,
  range: Range,
  column: number,
  title: string,
  kind: 'Text' | 'Number' | 'Date',
  sorted: [string, unknown][],
  close: () => void,
  mount: (element: HTMLElement) => void,
  apply: (conditions: Condition[]) => void,
  { row, submenu }: ReturnType<typeof filterMenuControls>,
): void {
  const choices = filterChoices[kind];
  const filterRect = new Range(
    range.row,
    range.col,
    range.rowCount,
    range.colCount,
  );
  // The trial marks the value-filter row with a check tile only while the column is filtered.
  const filterButton = row(
    ftext(`${kind.toLowerCase()}Filters`, `${kind} Filters`),
    filter.isFiltered(column) ? 'listCheck' : undefined,
  );
  submenu(
    filterButton,
    choices.map(([choiceKey, label]) => ({
      label: ftext(`choice.${choiceKey}`, label),
      action: () => {
        if (choiceKey === 'top10') {
          mount(top10Dialog(filterRect, apply, close));
          return;
        }
        if (choiceKey === 'aboveAverage') {
          apply([averageCondition(filterRect, 0)]);
          return;
        }
        if (choiceKey === 'belowAverage') {
          apply([averageCondition(filterRect, 1)]);
          return;
        }
        if (choiceKey === 'allDatesInPeriod') return; // applies through the nested period flyout
        const dynamic = dynamicDateCondition(choiceKey);
        if (dynamic) {
          apply([dynamic]);
          return;
        }
        const dialog = customFilterDialog(
          title,
          kind,
          sorted.map(([k]) => k),
          predefinedOperator[choiceKey] ?? 0,
          choiceKey === 'between',
          apply,
          close,
        );
        mount(dialog);
      },
    })),
  );
  if (kind === 'Date') {
    filterButton.parentElement
      ?.querySelectorAll('.sheetsmith-filter-submenu')
      .forEach((menu) => menu.classList.add('sheetsmith-filter-date-menu'));
    const nested = [
      ...root.querySelectorAll<HTMLElement>(
        '.sheetsmith-filter-date-menu .sheetsmith-filter-command',
      ),
    ].find(
      (item) =>
        item.textContent ===
        ftext('choice.allDatesInPeriod', 'All Dates in Period'),
    );
    nested?.classList.add('sheetsmith-filter-has-nested');
    if (nested?.parentElement)
      attachPeriodFlyout(nested.parentElement, nested, (condition) =>
        apply([condition]),
      );
  }
}
