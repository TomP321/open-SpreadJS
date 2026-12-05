import type { Worksheet } from '../worksheet.ts';
import type { RowFilterBase } from './filters.ts';
import { Condition } from './conditions.ts';
import { ftext } from './filter-menu-conditions.ts';
import { filterMenuValues } from './filter-menu-values.ts';
import { filterMenuControls } from './filter-menu-controls.ts';
import { addFilterColorCommands } from './filter-menu-colors.ts';
import { addFilterValueCommands } from './filter-menu-value-commands.ts';
import { addFilterValueList } from './filter-menu-list.ts';
import { attachFilterMenuInteraction } from './filter-menu-interaction.ts';

export function filterMenu(
  sheet: Worksheet,
  filter: RowFilterBase,
  column: number,
  title: string,
  close: () => void,
  mount: (element: HTMLElement) => void,
): HTMLElement {
  const root = document.createElement('div');
  root.className = 'sheetsmith-filter-menu gc-filter-dialog-style';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-label', ftext('title', 'Filter {0}', title));
  root.tabIndex = -1;
  const range = filter.range!;
  const { values, sorted, kind, selected } = filterMenuValues(
    sheet,
    filter,
    range,
    column,
  );
  const apply = (conditions: Condition[]) => {
    filter.removeFilterItems(column);
    filter.addFilterItem(column, conditions);
    filter.filter(column);
    close();
  };
  const controls = filterMenuControls(root);
  // The no-argument overload reads the raw dialog visibility record.
  const visible = filter.filterDialogVisibleInfo() as Record<string, boolean>;
  addFilterColorCommands(
    sheet,
    filter,
    range,
    column,
    title,
    close,
    apply,
    visible,
    controls,
  );
  if (visible.filterByValue !== false)
    addFilterValueCommands(
      root,
      filter,
      range,
      column,
      title,
      kind,
      sorted,
      close,
      mount,
      apply,
      controls,
    );
  if (visible.listFilterArea !== false)
    addFilterValueList(
      root,
      sheet,
      filter,
      range,
      column,
      values,
      sorted,
      selected,
      close,
      apply,
    );
  attachFilterMenuInteraction(root, close);
  return root;
}
