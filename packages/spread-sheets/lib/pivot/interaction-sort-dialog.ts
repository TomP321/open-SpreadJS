import type { PivotTable } from './pivot-table.ts';
import { FONT, ptext, styleDropdown } from './interaction-dropdown-dom.ts';

export function openMoreSortDialog(
  table: PivotTable,
  fieldName: string,
  panel: HTMLElement,
  host: HTMLElement,
): void {
  panel.querySelector('.gc-pivot-sort-dialog')?.remove();
  const dialog = document.createElement('div');
  dialog.className = 'gc-pivot-sort-dialog sheetsmith-pivot-filter';
  styleDropdown(dialog);
  dialog.style.left = '40px';
  dialog.style.top = '60px';
  dialog.style.width = '210px';
  const title = document.createElement('div');
  title.textContent = ptext('sortBy', 'Sort "{0}" By', fieldName);
  title.style.cssText = 'padding:4px 6px;';
  dialog.append(title);
  const makeRadio = (labelText: string, checked: boolean): HTMLLabelElement => {
    const label = document.createElement('label');
    label.style.cssText =
      'display:flex;align-items:center;gap:6px;padding:2px 10px;';
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = `pivot-sort-${fieldName}`;
    input.checked = checked;
    label.append(input, document.createTextNode(labelText));
    return label;
  };
  // The runtime supports the single-argument getter although the public signature requires sortInfo.
  const current =
    (table.sort as (name: string) => { sortType?: number } | undefined)(
      fieldName,
    )?.sortType ?? 0;
  const manual = makeRadio(ptext('sortManual', 'Manual'), current === 2);
  const asc = makeRadio(
    ptext('sortAscending', 'Ascending (A to Z)'),
    current === 0,
  );
  const desc = makeRadio(
    ptext('sortDescending', 'Descending (Z to A)'),
    current === 1,
  );
  dialog.append(manual, asc, desc);
  const buttons = document.createElement('div');
  buttons.style.cssText =
    'display:flex;justify-content:flex-end;gap:8px;padding:6px;';
  const ok = document.createElement('button');
  ok.textContent = ptext('ok', 'OK');
  ok.style.cssText =
    'font:' +
    FONT +
    ';padding:2px 16px;cursor:pointer;border:1px solid #adadad;background:#e4e4e4;';
  ok.addEventListener('click', () => {
    let sortType = 2;
    if (asc.querySelector('input')!.checked) sortType = 0;
    else if (desc.querySelector('input')!.checked) sortType = 1;
    if (sortType === 2)
      table.sort(fieldName, {
        sortType: 2,
        customSortList: (table.getItemsByField(fieldName) ?? []).map(String),
      });
    else table.sort(fieldName, { sortType });
    dialog.remove();
    panel.remove();
  });
  const cancel = document.createElement('button');
  cancel.textContent = ptext('cancel', 'Cancel');
  cancel.style.cssText = ok.style.cssText;
  cancel.addEventListener('click', () => dialog.remove());
  buttons.append(ok, cancel);
  dialog.append(buttons);
  host.append(dialog);
}
