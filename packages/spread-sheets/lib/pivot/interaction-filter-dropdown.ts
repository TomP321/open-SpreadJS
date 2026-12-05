import type { PivotTable } from './pivot-table.ts';
import { PivotTableFieldType } from './types.ts';
import { FONT, ptext, styleDropdown } from './interaction-dropdown-dom.ts';
import { addFilterMenu } from './interaction-filter-menu.ts';
import { addFilterItems } from './interaction-filter-items.ts';
import { addFilterButtons } from './interaction-filter-buttons.ts';

/** The "Select field" filter/sort dropdown of a pivot header button. */
export function openPivotFilterDropdown(
  table: PivotTable,
  fieldName: string,
  host: HTMLElement,
  x: number,
  y: number,
): void {
  const panel = document.createElement('div');
  panel.className = 'gc-pivot-filter-panel sheetsmith-pivot-filter';
  styleDropdown(panel);
  panel.style.left = `${Math.min(x, (host.clientWidth ?? host.offsetWidth) - 260)}px`;
  panel.style.top = `${y}px`;

  const title = document.createElement('div');
  title.textContent = ptext('selectField', 'Select field');
  title.style.cssText = 'padding:2px 6px 4px;';
  const select = document.createElement('select');
  select.style.cssText =
    'width:calc(100% - 12px);margin:0 6px 4px;font:' + FONT + ';';
  for (const info of table.getFieldsByArea()) {
    if (info.pivotArea === PivotTableFieldType.valueField) continue;
    const option = document.createElement('option');
    option.value = option.textContent = info.fieldName;
    select.append(option);
  }
  select.value = fieldName;
  panel.append(title, select);

  const refreshClear = addFilterMenu(table, panel, host, select);
  const list = addFilterItems(table, panel, select, refreshClear);
  addFilterButtons(table, panel, select, list);
  host.append(panel);
  // Like the trial, a click outside the panel closes it.
  setTimeout(() => {
    const away = (e: Event): void => {
      // The listener receives pointer events dispatched on DOM nodes.
      if (!panel.contains(e.target as Node | null)) {
        panel.remove();
        document.removeEventListener('pointerdown', away, true);
      }
    };
    document.addEventListener('pointerdown', away, true);
  }, 0);
}
