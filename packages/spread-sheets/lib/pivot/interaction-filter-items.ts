import type { PivotTable } from './pivot-table.ts';
import { FONT, ptext } from './interaction-dropdown-dom.ts';

export function addFilterItems(
  table: PivotTable,
  panel: HTMLElement,
  select: HTMLSelectElement,
  refreshClear: () => void,
): HTMLElement {
  const search = document.createElement('input');
  search.placeholder = ptext('search', 'Search');
  search.style.cssText =
    'width:calc(100% - 12px);margin:6px;padding:3px 4px;font:' +
    FONT +
    ';box-sizing:border-box;';
  panel.append(search);
  const checkRow = document.createElement('div');
  checkRow.style.cssText = 'display:flex;gap:14px;padding:0 6px;';
  const mkCheckAll = (
    text: string,
    mark: string,
    on: boolean,
  ): HTMLSpanElement => {
    const span = document.createElement('span');
    span.style.cssText =
      'cursor:pointer;display:flex;align-items:center;gap:4px;';
    const icon = document.createElement('span');
    icon.textContent = mark;
    icon.style.cssText =
      'color:' + (on ? '#2e8b57' : '#c33') + ';font-weight:bold;';
    const label = document.createElement('span');
    label.textContent = text;
    span.append(icon, label);
    span.addEventListener('click', () => {
      list
        .querySelectorAll<HTMLInputElement>('input[type=checkbox]')
        .forEach((cb) => {
          cb.checked = on;
        });
    });
    return span;
  };
  checkRow.append(
    mkCheckAll(ptext('checkAll', 'Check All'), '✔', true),
    mkCheckAll(ptext('uncheckAll', 'Uncheck All'), '✖', false),
  );
  panel.append(checkRow);

  const list = document.createElement('div');
  list.style.cssText =
    'max-height:180px;overflow:auto;margin:6px;padding:2px 4px;border:1px solid #d8d8d8;';
  const render = (): void => {
    list.textContent = '';
    const filter = search.value.trim().toLowerCase();
    // Legacy filter objects may omit the text item; read that optional member without normalising.
    const previous = table.labelFilter(select.value) as
      { textItem?: { isAll: boolean; list: string[] } } | undefined;
    const selected =
      previous?.textItem && !previous.textItem.isAll
        ? new Set(previous.textItem.list.map(String))
        : null;
    const items = table.getItemsByField(select.value, true) ?? [];
    for (const item of items) {
      const text = String(item);
      if (filter && !text.toLowerCase().includes(filter)) continue;
      const rowLabel = document.createElement('label');
      rowLabel.style.cssText =
        'display:flex;align-items:center;gap:6px;padding:1px 2px;';
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.checked = selected ? selected.has(text) : true;
      box.value = text;
      rowLabel.append(box, document.createTextNode(text));
      list.append(rowLabel);
    }
    refreshClear();
  };
  search.addEventListener('input', render);
  select.addEventListener('change', render);
  render();
  panel.append(list);
  return list;
}
