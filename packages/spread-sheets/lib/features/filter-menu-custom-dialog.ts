import { Condition } from './conditions.ts';
import { ltext } from '../localization.ts';
import {
  CF,
  ftext,
  operatorEntries,
  comparison,
} from './filter-menu-conditions.ts';

export function customFilterDialog(
  title: string,
  kind: string,
  values: string[],
  initial: number,
  between: boolean,
  apply: (conditions: Condition[]) => void,
  close: () => void,
): HTMLElement {
  const dialog = document.createElement('div');
  dialog.className = 'sheetsmith-custom-filter';
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-label', ftext('custom.title', 'Custom AutoFilter'));
  const titleBar = document.createElement('div');
  titleBar.className = 'sheetsmith-custom-title';
  const titleText = document.createElement('span');
  titleText.className = 'sheetsmith-custom-title-text';
  titleText.textContent = ftext('custom.title', 'Custom AutoFilter');
  titleBar.append(titleText);
  const cross = document.createElement('span');
  cross.className = 'sheetsmith-custom-close';
  cross.textContent = '×';
  cross.setAttribute('aria-label', ftext('close', 'Close'));
  cross.addEventListener('click', close);
  titleBar.append(cross);
  dialog.append(titleBar);
  const show = document.createElement('div');
  show.className = 'sheetsmith-custom-show';
  show.textContent = ftext('custom.showRows', 'Show rows where:');
  dialog.append(show);
  const item = document.createElement('div');
  item.className = 'sheetsmith-custom-item';
  item.textContent = title;
  dialog.append(item);
  const selects: HTMLSelectElement[] = [],
    inputs: HTMLInputElement[] = [];
  for (let i = 0; i < 2; i++) {
    const row = document.createElement('div');
    row.className = 'sheetsmith-custom-condition';
    row.style.top = `${83 + i * 67}px`;
    const select = document.createElement('select');
    select.setAttribute(
      'aria-label',
      ftext('custom.condition', 'Condition {0}', i + 1),
    );
    select.add(new Option('', ''));
    operatorEntries.forEach(([key, name], index) =>
      select.add(
        new Option(ftext(`custom.operator.${key}`, name), String(index)),
      ),
    );
    if (i === 0) select.value = String(between ? 3 : initial);
    else select.value = between ? '5' : '';
    const wrap = document.createElement('div');
    wrap.className = 'sheetsmith-custom-value';
    const list = document.createElement('select');
    list.setAttribute(
      'aria-label',
      ftext('custom.valueList', 'Value list {0}', i + 1),
    );
    list.add(new Option('', ''));
    for (const value of values) list.add(new Option(value, value));
    const input = document.createElement('input');
    input.setAttribute('aria-label', ftext('custom.value', 'Value {0}', i + 1));
    input.value = '';
    list.addEventListener('change', () => {
      input.value = list.value;
    });
    input.addEventListener('input', () => {
      list.value = [...list.options].some(
        (option) => option.value === input.value,
      )
        ? input.value
        : '';
    });
    wrap.append(list, input);
    row.append(select, wrap);
    dialog.append(row);
    selects.push(select);
    inputs.push(input);
    if (i === 0) {
      const conjunction: HTMLElement & {
        and?: HTMLInputElement;
        or?: HTMLInputElement;
      } = document.createElement('div');
      conjunction.className = 'sheetsmith-custom-conjunction';
      const and = document.createElement('input');
      and.type = 'radio';
      and.name = `sheetsmith-filter-${Math.random().toString(36).slice(2)}`;
      and.checked = true;
      and.value = 'and';
      const or = document.createElement('input');
      or.type = 'radio';
      or.name = and.name;
      or.value = 'or';
      const andLabel = document.createElement('label');
      andLabel.append(and, ftext('custom.and', 'And'));
      const orLabel = document.createElement('label');
      orLabel.append(or, ftext('custom.or', 'Or'));
      conjunction.append(andLabel, orLabel);
      dialog.append(conjunction);
      conjunction.and = and;
      conjunction.or = or;
    }
  }
  const hint = document.createElement('div');
  hint.className = 'sheetsmith-custom-hint';
  const escapedCharacters: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
  };
  const hintOne = ltext(
    'filter.custom.hintOne',
    'Use ? to represent any single character',
  ).replace(/[&<>]/g, (c) => escapedCharacters[c]);
  const hintStar = ltext(
    'filter.custom.hintStar',
    'Use * to represent any series of characters',
  ).replace(/[&<>]/g, (c) => escapedCharacters[c]);
  hint.innerHTML = `<p>${hintOne}</p><p>${hintStar}</p>`;
  dialog.append(hint);
  // The conjunction created above owns the radio element as a custom DOM property.
  const conjunction = dialog.querySelector<
    HTMLElement & { and?: HTMLInputElement }
  >('.sheetsmith-custom-conjunction')!;
  const footer = document.createElement('div');
  footer.className = 'sheetsmith-custom-footer';
  const ok = document.createElement('input');
  ok.type = 'button';
  ok.value = ftext('ok', 'OK');
  ok.addEventListener('click', () => {
    const conditions = selects.flatMap((s, i) =>
      s.value === ''
        ? []
        : [comparison(Number(s.value), inputs[i].value, kind)],
    );
    if (conditions.length === 2 && conjunction.and?.checked)
      apply([
        new Condition(CF.ConditionType.relationCondition, {
          item1: conditions[0],
          item2: conditions[1],
        }),
      ]);
    else apply(conditions);
  });
  const cancel = document.createElement('input');
  cancel.type = 'button';
  cancel.value = ftext('cancel', 'Cancel');
  cancel.addEventListener('click', close);
  footer.append(ok, cancel);
  dialog.append(footer);
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      close();
    } else if (e.key === 'Enter') ok.click();
  });
  return dialog;
}
