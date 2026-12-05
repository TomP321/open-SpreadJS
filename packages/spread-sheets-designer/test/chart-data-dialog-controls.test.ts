// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { Designer } from '../lib/designer.ts';
import {
  SelectDataBody,
  HiddenEmptyCellsBody,
  type SelectDataDraft,
} from '../lib/dialogs/SelectDataDialogs.tsx';
import { englishResources } from '../lib/resources.ts';
import { T } from '../lib/dialogs/t.ts';
import { stubCanvas2d } from './canvas-stub.js';

stubCanvas2d();
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let host: HTMLElement;
let root: Root;

beforeEach(() => {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

function press(target: HTMLElement, key: string): boolean {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
  });
  act(() => target.dispatchEvent(event));
  return event.defaultPrevented;
}

function mountChartSource() {
  const workbook = new GC.Spread.Sheets.Workbook();
  const sheet = workbook.getActiveSheet();
  sheet.name('Data');
  sheet.setValue(1, 0, 'North');
  sheet.setValue(2, 0, 'South');
  sheet.setSelection(0, 0, 3, 2);
  const chart = sheet.charts.add(
    'chart',
    GC.Spread.Sheets.Charts.ChartType.columnClustered,
    0,
    0,
    300,
    180,
    'A1:C3',
  );
  const showDialog =
    vi.fn<
      (
        name: string,
        draft: Record<string, unknown>,
        onOk: (result: Record<string, unknown>) => void,
        onCancel: () => void,
      ) => void
    >();
  const invalidate = vi.fn();
  const designer: Designer = Object.assign(Object.create(Designer.prototype), {
    gc: GC,
    resources: englishResources,
    getWorkbook: () => workbook,
    showDialog,
    invalidate,
  });
  const north = { name: 'Data!$A$2', values: 'Data!$B$2:$C$2' };
  const south = { name: 'Data!$A$3', values: 'Data!$B$3:$C$3' };
  let data: SelectDataDraft = {
    chartName: 'chart',
    range: '=Data!$A$1:$C$3',
    rowsAsSeries: true,
    series: [north, south],
    categoryRange: 'Data!$B$1:$C$1',
    categories: ['Jan', 'Feb'],
    selected: 0,
  };
  const update = vi.fn((path: string, value: unknown) => {
    data = { ...data, [path]: value };
    root.render(createElement(SelectDataBody, { designer, data, update }));
  });
  act(() =>
    root.render(createElement(SelectDataBody, { designer, data, update })),
  );
  return { north, south, update, showDialog, chart, invalidate };
}

const buttons = () => Array.from(host.querySelectorAll('button'));
const name = (button: HTMLButtonElement) =>
  button.getAttribute('aria-label') ?? button.textContent?.trim();
const options = () =>
  Array.from(host.querySelectorAll<HTMLElement>('[role=option]'));
const click = (element: HTMLElement) => act(() => element.click());

describe('Select Data Source Ant Design controls', () => {
  it('preserves range editing, picking, ordered actions and series/category lists', () => {
    const { north, south, update, showDialog } = mountChartSource();
    const controls = buttons();
    expect(controls.map(name)).toEqual([
      T('chartDataRange', 'Chart data range:'),
      T('switchRowColumn', 'Switch Row/Column'),
      T('add', 'Add'),
      T('editLabel', 'Edit'),
      T('remove', 'Remove'),
      T('moveUp', 'Move Up'),
      T('moveDown', 'Move Down'),
      T('editLabel', 'Edit'),
      T('hiddenAndEmptyCells', 'Hidden and Empty Cells'),
    ]);
    expect(controls.every((button) => button.tabIndex === 0)).toBe(true);
    const editor = host.querySelector<HTMLInputElement>('input')!;
    expect(editor.labels?.[0].textContent).toBe(
      T('chartDataRange', 'Chart data range:'),
    );
    expect(editor.value).toBe('=Data!$A$1:$C$3');
    act(() => {
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )!.set!.call(editor, '=Data!$B$2:$C$3');
      editor.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(update).toHaveBeenLastCalledWith('range', '=Data!$B$2:$C$3');
    click(controls[0]);
    expect(update).toHaveBeenLastCalledWith('range', '=Data!$A$1:$B$3');
    const lists = host.querySelectorAll('[role=listbox]');
    expect(lists).toHaveLength(2);
    expect(lists[1].getAttribute('aria-label')).toBe(
      T('categoryAxisLabels', 'Horizontal (Category) Axis Labels'),
    );
    expect(lists[1].textContent).toContain('Jan');
    expect(lists[1].textContent).toContain('Feb');
    expect(
      lists[1].querySelectorAll('[role=option], [tabindex="0"]'),
    ).toHaveLength(0);
    expect(options().map((item) => item.textContent)).toEqual([
      'North',
      'South',
    ]);
    expect(options().map((item) => item.tabIndex)).toEqual([0, 0]);
    expect(options().map((item) => item.getAttribute('aria-selected'))).toEqual(
      ['true', 'false'],
    );
    expect(press(options()[0], 'ArrowDown')).toBe(true);
    expect(document.activeElement).toBe(options()[1]);
    expect(update).toHaveBeenLastCalledWith('selected', 1);
    expect(press(options()[1], 'ArrowRight')).toBe(true);
    expect(update).toHaveBeenLastCalledWith('selected', 1);
    expect(press(options()[0], ' ')).toBe(true);
    expect(update).toHaveBeenLastCalledWith('selected', 0);
    expect(press(options()[0], 'Enter')).toBe(false);
    click(controls[6]);
    expect(update).toHaveBeenCalledWith('series', [south, north]);
    expect(update).toHaveBeenLastCalledWith('selected', 1);
    click(controls[5]);
    expect(update).toHaveBeenCalledWith('series', [north, south]);
    click(controls[2]);
    expect(showDialog).toHaveBeenLastCalledWith(
      'addSeriesDialogTemplate',
      { name: '', values: '' },
      expect.any(Function),
      expect.any(Function),
    );
    click(controls[3]);
    expect(showDialog).toHaveBeenLastCalledWith(
      'editSeriesDialogTemplate',
      north,
      expect.any(Function),
      expect.any(Function),
    );
    click(controls[7]);
    expect(showDialog).toHaveBeenLastCalledWith(
      'chartCategoryLabelsDialogTemplate',
      { range: 'Data!$B$1:$C$1' },
      expect.any(Function),
      expect.any(Function),
    );
    click(controls[4]);
    expect(update).toHaveBeenCalledWith('series', [south]);
    const calls = update.mock.calls.length;
    expect(press(options()[0], 'ArrowDown')).toBe(false);
    expect(update).toHaveBeenCalledTimes(calls);
    click(controls[1]);
    expect(update).toHaveBeenCalledWith('rowsAsSeries', false);
    expect(update).toHaveBeenLastCalledWith('selected', 0);
  });

  it('opens the hidden-cell settings and commits chart properties only on confirmation', () => {
    const { chart, showDialog, invalidate } = mountChartSource();
    const initial = {
      blanks: chart.displayBlanksAs(),
      naAsBlank: chart.displayNaAsBlank(),
      hidden: chart.ignoreHidden(),
    };
    click(buttons()[8]);
    expect(showDialog).toHaveBeenCalledWith(
      'hiddenEmptyCellsDialogTemplate',
      initial,
      expect.any(Function),
      expect.any(Function),
    );
    const [, , confirm, cancel] = showDialog.mock.calls[0];
    cancel();
    expect(chart.displayBlanksAs()).toBe(initial.blanks);
    expect(chart.displayNaAsBlank()).toBe(initial.naAsBlank);
    expect(chart.ignoreHidden()).toBe(initial.hidden);
    expect(invalidate).not.toHaveBeenCalled();
    confirm({ blanks: 2, naAsBlank: true, hidden: false });
    expect(chart.displayBlanksAs()).toBe(2);
    expect(chart.displayNaAsBlank()).toBe(true);
    expect(chart.ignoreHidden()).toBe(false);
    expect(invalidate).toHaveBeenCalledTimes(1);
  });

  it('keeps blank-display radio values, native group and checkbox toggles', () => {
    let data: Record<string, unknown> = {
      blanks: 0,
      naAsBlank: false,
      hidden: true,
    };
    const update = vi.fn((path: string, value: unknown) => {
      data = { ...data, [path]: value };
      root.render(createElement(HiddenEmptyCellsBody, { data, update }));
    });
    act(() =>
      root.render(createElement(HiddenEmptyCellsBody, { data, update })),
    );
    const radios = Array.from(
      host.querySelectorAll<HTMLInputElement>('input[type=radio]'),
    );
    const checks = Array.from(
      host.querySelectorAll<HTMLInputElement>('input[type=checkbox]'),
    );
    expect(radios.map((radio) => radio.getAttribute('aria-label'))).toEqual([
      T('gaps', 'Gaps'),
      T('zero', 'Zero'),
      T('connectDataPoints', 'Connect data points with line'),
    ]);
    expect(
      radios.every(
        (radio) => radio.name === 'sd-blanks' && radio.tabIndex === 0,
      ),
    ).toBe(true);
    expect(radios.map((radio) => radio.checked)).toEqual([true, false, false]);
    expect(press(radios[0], 'ArrowRight')).toBe(true);
    expect(document.activeElement).toBe(radios[1]);
    expect(update).toHaveBeenLastCalledWith('blanks', 1);
    expect(press(radios[2], ' ')).toBe(true);
    expect(update).toHaveBeenLastCalledWith('blanks', 2);
    expect(press(radios[2], 'Enter')).toBe(false);
    expect(checks.map((check) => check.getAttribute('aria-label'))).toEqual([
      T('showNaAsEmpty', 'Show #N/A as an empty cell'),
      T('showHiddenData', 'Show data in hidden rows and columns'),
    ]);
    expect(checks.every((check) => check.tabIndex === 0)).toBe(true);
    expect(checks.map((check) => check.checked)).toEqual([false, true]);
    click(checks[0]);
    expect(update).toHaveBeenLastCalledWith('naAsBlank', true);
    click(checks[1]);
    expect(update).toHaveBeenLastCalledWith('hidden', false);
    expect(press(checks[1], 'Enter')).toBe(false);
  });
});
