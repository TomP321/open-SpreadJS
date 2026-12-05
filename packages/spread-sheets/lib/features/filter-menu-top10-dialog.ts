import { Condition } from './conditions.ts';
import { Range } from '../primitives.ts';
import { CF, ftext } from './filter-menu-conditions.ts';

/** Top 10 dialog (trial "Top 10 Auto Filter"): Show top/bottom N Items/Percent. */
export function top10Dialog(
  rect: Range,
  apply: (conditions: Condition[]) => void,
  close: () => void,
): HTMLElement {
  const dialog = document.createElement('div');
  dialog.className = 'sheetsmith-custom-filter sheetsmith-top10-dialog';
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-label', ftext('top10.title', 'Top 10 Auto Filter'));
  dialog.tabIndex = -1;
  const titleBar = document.createElement('div');
  titleBar.className = 'sheetsmith-custom-title';
  const titleText = document.createElement('span');
  titleText.className = 'sheetsmith-custom-title-text';
  titleText.textContent = ftext('top10.title', 'Top 10 Auto Filter');
  titleBar.append(titleText);
  const cross = document.createElement('span');
  cross.className = 'sheetsmith-custom-close';
  cross.textContent = '\u00d7';
  cross.setAttribute('aria-label', ftext('close', 'Close'));
  cross.addEventListener('click', close);
  titleBar.append(cross);
  dialog.append(titleBar);
  const showRows = document.createElement('div');
  showRows.className = 'sheetsmith-custom-show';
  showRows.textContent = ftext('top10.show', 'Show');
  dialog.append(showRows);
  const row = document.createElement('div');
  row.className = 'sheetsmith-top10-row';
  const order = document.createElement('select');
  order.setAttribute('aria-label', ftext('top10.order', 'Order'));
  order.add(new Option(ftext('top10.top', 'top'), '0'));
  order.add(new Option(ftext('top10.bottom', 'bottom'), '1'));
  const count = document.createElement('input');
  count.type = 'text';
  count.value = '10';
  count.className = 'sheetsmith-top10-count';
  count.setAttribute('aria-label', ftext('top10.count', 'Count'));
  const unit = document.createElement('select');
  unit.setAttribute('aria-label', ftext('top10.unit', 'Unit'));
  unit.add(new Option(ftext('top10.items', 'Items'), '0'));
  unit.add(new Option(ftext('top10.percent', 'Percent'), '1'));
  row.append(order, count, unit);
  dialog.append(row);
  const footer = document.createElement('div');
  footer.className = 'sheetsmith-custom-footer';
  const ok = document.createElement('input');
  ok.type = 'button';
  ok.value = ftext('ok', 'OK');
  ok.addEventListener('click', () => {
    const rank = Math.max(1, Math.trunc(Number(count.value)) || 10);
    const args: Record<string, unknown> = {
      expected: rank,
      type: order.value === '1' ? 1 : 0,
    };
    if (unit.value === '1') args.isPercent = true; // trial stores isPercent only for Percent mode
    apply([
      new Condition(CF.ConditionType.top10Condition, args).ranges([rect]),
    ]);
    close();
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
