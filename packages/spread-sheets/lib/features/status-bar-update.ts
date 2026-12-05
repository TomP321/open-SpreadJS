import { stext } from './control-captions.ts';
import { statusNumber } from './status-number.ts';
import { StatusBar } from './status-bar.ts';
import { type StatusBarState } from './status-bar-state.ts';

export function statusBarUpdate(receiver: StatusBar): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as StatusBarState;
  if (!state.workbook) return;
  const sheet = state.workbook.getActiveSheet(),
    selections = sheet
      .getSelections()
      .map((r) => r.normalized(sheet.getRowCount(), sheet.getColumnCount()));
  let count = 0;
  const values: number[] = [];
  // Official semantics (measured black-box): Count counts every cell that holds a value —
  // empty strings and booleans included — while only finite numbers feed Sum/Average/Min/Max.
  for (const [row, col] of sheet._viewCellStore()?.entries() ?? [])
    if (selections.some((r) => r.contains(row, col))) {
      const value = sheet.getValue(row, col);
      if (value != null) count++;
      if (typeof value === 'number' && Number.isFinite(value))
        values.push(value);
    }
  const sum = values.reduce((a, b) => a + b, 0),
    show = count > 1;
  const computed: Record<string, string> = {
    cellMode: state.mode,
    count: show ? `Count: ${count}` : '',
    numericalCount: show ? `Numerical Count: ${values.length}` : '',
    sum: show && values.length ? `Sum: ${statusNumber(sum)}` : '',
    average:
      show && values.length
        ? `Average: ${statusNumber(sum / values.length)}`
        : '',
    min:
      show && values.length ? `Min: ${statusNumber(Math.min(...values))}` : '',
    max:
      show && values.length ? `Max: ${statusNumber(Math.max(...values))}` : '',
    zoomPanel: `${Math.round(sheet.zoom() * 100)}%`,
  };
  const painted: Record<string, string> = {
    cellMode: stext(`mode.${state.mode}`, state.mode),
    count: show ? stext('count', 'Count: {0}', count) : '',
    numericalCount: show
      ? stext('numericalCount', 'Numerical Count: {0}', values.length)
      : '',
    sum:
      show && values.length ? stext('sum', 'Sum: {0}', statusNumber(sum)) : '',
    average:
      show && values.length
        ? stext('average', 'Average: {0}', statusNumber(sum / values.length))
        : '',
    min:
      show && values.length
        ? stext('min', 'Min: {0}', statusNumber(Math.min(...values)))
        : '',
    max:
      show && values.length
        ? stext('max', 'Max: {0}', statusNumber(Math.max(...values)))
        : '',
    zoomPanel: computed.zoomPanel,
  };
  for (const item of state.items) {
    if (item.name === 'zoomSlider') {
      const input = state.view.querySelector<HTMLInputElement>(
        '.status-zoomSlider input',
      );
      if (input) input.value = String(Math.round(sheet.zoom() * 100));
    } else if (item.name in computed) {
      item.value = computed[item.name];
      item.onUpdate(painted[item.name] ?? String(item.value));
    } else {
      item.onUpdate();
      if (['progress', 'calcProgress'].includes(item.name))
        state.view.querySelector<HTMLElement>(
          `.status-${item.name}`,
        )!.style.display = 'none';
    }
  }
}
