import type { PivotTable } from './pivot-table.ts';
import { FONT, ptext } from './interaction-dropdown-dom.ts';

export function addFilterButtons(
  table: PivotTable,
  panel: HTMLElement,
  select: HTMLSelectElement,
  list: HTMLElement,
): void {
  const buttons = document.createElement('div');
  buttons.style.cssText =
    'display:flex;justify-content:flex-end;gap:8px;padding:4px 6px;';
  const mkButton = (text: string, primary: boolean): HTMLButtonElement => {
    const button = document.createElement('button');
    button.textContent = text;
    button.style.cssText =
      'font:' +
      FONT +
      ';padding:2px 16px;cursor:pointer;' +
      (primary
        ? 'border:2px solid #3c89d9;background:#fff;color:#333;'
        : 'border:1px solid #adadad;background:#e4e4e4;color:#333;');
    return button;
  };
  const ok = mkButton(ptext('ok', 'OK'), true);
  ok.addEventListener('click', () => {
    const boxes = [
      ...list.querySelectorAll<HTMLInputElement>('input[type=checkbox]'),
    ];
    const all = boxes.length > 0 && boxes.every((box) => box.checked);
    const none = boxes.length > 0 && boxes.every((box) => !box.checked);
    if (all) table.labelFilter(select.value, null);
    else if (!none)
      table.labelFilter(select.value, {
        textItem: {
          list: boxes.filter((b) => b.checked).map((b) => b.value),
          isAll: false,
        },
      });
    else
      table.labelFilter(select.value, { textItem: { list: [], isAll: false } });
    panel.remove();
  });
  const cancel = mkButton(ptext('cancel', 'Cancel'), false);
  cancel.addEventListener('click', () => panel.remove());
  buttons.append(ok, cancel);
  panel.append(buttons);
}
