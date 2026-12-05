// @vitest-environment jsdom
import { act, createElement, type FC } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { Designer } from '../lib/designer.ts';
import type { DialogData } from '../lib/designer-api.ts';
import {
  SortDialogBody,
  RemoveDuplicatesBody,
  TextToColumnsWizard,
  SubtotalDialogBody,
  ValidationHighlightBody,
  sortDataFromSelection,
  duplicateDataFromSelection,
  subtotalDataFromSelection,
  textToColumnsDataFromSelection,
  type BodyProps,
} from '../lib/dialogs/DataDialogs.tsx';
import { stubCanvas2d } from './canvas-stub.js';

stubCanvas2d();
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
let host: HTMLElement;
let root: Root;
let workbook: InstanceType<typeof GC.Spread.Sheets.Workbook>;
let designer: Designer;
let data: DialogData;

beforeEach(() => {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  workbook = new GC.Spread.Sheets.Workbook();
  const sheet = workbook.getActiveSheet();
  sheet.setValue(0, 0, 'Region');
  sheet.setValue(0, 1, 'Total');
  sheet.setValue(1, 0, 'North');
  sheet.setValue(1, 1, 4);
  sheet.setValue(2, 0, 'South');
  sheet.setValue(2, 1, 7);
  sheet.setSelection(0, 0, 3, 2);
  designer = Object.assign(Object.create(Designer.prototype), {
    getWorkbook: () => workbook,
    resources: {},
    gc: GC,
  });
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  workbook.destroy();
});

function mount(Body: FC<BodyProps>, initial: DialogData): void {
  data = initial;
  const render = () =>
    root.render(createElement(Body, { designer, data, update }));
  const update = (path: string | undefined, value: unknown) => {
    if (path === undefined) throw new Error('Missing binding path');
    data = { ...data, [path]: value };
    render();
  };
  act(render);
}
function findButton(name: string, scope: ParentNode = host): HTMLButtonElement {
  const button = Array.from(
    scope.querySelectorAll<HTMLButtonElement>('button'),
  ).find(
    (element) =>
      (element.getAttribute('aria-label') ?? element.textContent?.trim()) ===
      name,
  );
  if (!button) throw new Error('Missing button: ' + name);
  return button;
}
function press(target: HTMLElement, key: string): boolean {
  const codes: Record<string, number> = {
    ' ': 32,
    Enter: 13,
    ArrowDown: 40,
    ArrowUp: 38,
    End: 35,
    Home: 36,
    Tab: 9,
  };
  const event = new KeyboardEvent('keydown', {
    key,
    keyCode: codes[key],
    bubbles: true,
    cancelable: true,
  });
  act(() => target.dispatchEvent(event));
  return event.defaultPrevented;
}
function choose(label: string, option: string): void {
  const field = host.querySelector<HTMLElement>(
    '[role=combobox][aria-label="' + label + '"]',
  )!;
  expect(field).not.toBeNull();
  press(field, 'ArrowDown');
  const list = document.getElementById(
    field.getAttribute('aria-controls') ?? '',
  );
  const item = Array.from(
    list!.querySelectorAll<HTMLElement>('[role=option]'),
  ).find((entry) => entry.textContent === option);
  expect(item).toBeDefined();
  act(() => item!.click());
}
function edit(field: HTMLInputElement, value: string): void {
  act(() => {
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )!.set!.call(field, value);
    field.dispatchEvent(new Event('input', { bubbles: true }));
  });
}
function checkbox(label: string): HTMLInputElement {
  return host.querySelector<HTMLInputElement>(
    'input[type=checkbox][aria-label="' + label + '"]',
  )!;
}
function dialog(name: string): HTMLElement {
  const element = Array.from(
    host.querySelectorAll<HTMLElement>('[role=dialog]'),
  ).find(
    (entry) =>
      document.getElementById(entry.getAttribute('aria-labelledby') ?? '')
        ?.textContent === name,
  );
  if (!element) throw new Error('Missing dialog: ' + name);
  return element;
}

describe('Ant Design Data dialog controls', () => {
  it('keeps sort level edits, copy, order, deletion and header binding', () => {
    mount(SortDialogBody, {
      ...sortDataFromSelection(designer),
      hasHeaders: true,
    });
    expect(findButton('Move Up').disabled).toBe(true);
    choose('Sort by', 'Total');
    expect(data.levels).toEqual([
      { column: 1, sortOn: 'Values', order: 'A to Z', color: '' },
    ]);
    act(() => findButton('Copy Level').click());
    expect(data.selected).toBe(1);
    expect(data.levels).toEqual([
      { column: 1, sortOn: 'Values', order: 'A to Z', color: '' },
      { column: 1, sortOn: 'Values', order: 'A to Z', color: '' },
    ]);
    act(() => findButton('Add Level').click());
    expect(data.selected).toBe(2);
    act(() => findButton('Move Up').click());
    expect(data.selected).toBe(1);
    act(() => findButton('Delete Level').click());
    expect(data.levels).toHaveLength(2);
    const headers = checkbox('My data has headers');
    expect(headers.tabIndex).toBe(-1);
    expect(press(headers, ' ')).toBe(true);
    expect(data.hasHeaders).toBe(false);
    expect(workbook.getActiveSheet().getValue(1, 1)).toBe(4);
  });

  it('keeps color ordering and the secondary orientation dialog bindings', () => {
    mount(SortDialogBody, {
      ...sortDataFromSelection(designer),
      hasHeaders: true,
    });
    choose('SortOn', 'Cell Color');
    expect(data.levels).toEqual([
      { column: -1, sortOn: 'Cell Color', order: 'On Top', color: '' },
    ]);
    choose('SortOrder', 'On Bottom');
    expect(data.levels).toEqual([
      { column: -1, sortOn: 'Cell Color', order: 'On Bottom', color: '' },
    ]);
    act(() => findButton('Options...').click());
    const options = dialog('Sort Options');
    const leftToRight = options.querySelector<HTMLInputElement>(
      'input[aria-label="Sort left to right"]',
    )!;
    act(() => leftToRight.click());
    expect(data.byRows).toBe(false);
    act(() => findButton('OK', options).click());
    expect(data.optionsOpen).toBe(false);
  });

  it('keeps the Remove Duplicates checkboxes and select/unselect all actions', () => {
    mount(RemoveDuplicatesBody, duplicateDataFromSelection(designer));
    expect(findButton('Select All').tabIndex).toBe(0);
    act(() => findButton('Unselect All').click());
    expect(data.checked).toEqual([false, false]);
    const column = checkbox('ColumnA');
    expect(column.tabIndex).toBe(0);
    expect(press(column, 'Enter')).toBe(true);
    expect(data.checked).toEqual([true, false]);
    act(() => findButton('Select All').click());
    expect(data.checked).toEqual([true, true]);
    act(() => checkbox('My data has headers').click());
    expect(data.hasHeaders).toBe(true);
    expect(checkbox('Region').checked).toBe(true);
  });

  it('preserves Text to Columns mode and delimiter bindings with the original Tab stops', () => {
    const initial = textToColumnsDataFromSelection(designer);
    mount(TextToColumnsWizard, initial);
    const delimited = host.querySelector<HTMLInputElement>(
      'input[aria-label="Delimited"]',
    )!;
    expect(press(delimited, 'ArrowDown')).toBe(true);
    expect(data.mode).toBe('Fixed width');
    expect(
      host.querySelector<HTMLInputElement>('input[aria-label="Fixed width"]')!
        .checked,
    ).toBe(true);
    mount(TextToColumnsWizard, { ...initial, step: 2 });
    expect(checkbox('Comma').tabIndex).toBe(-1);
    act(() => checkbox('Comma').click());
    expect(data.delimiters).toEqual({
      tab: true,
      semicolon: false,
      comma: true,
      space: false,
      other: '',
    });
    edit(
      host.querySelector<HTMLInputElement>('input[aria-label="otherChar"]')!,
      '|',
    );
    expect(data.delimiters).toEqual({
      tab: true,
      semicolon: false,
      comma: true,
      space: false,
      other: '|',
    });
    act(() => checkbox('Treat consecutive delimiters as one').click());
    expect(data.consecutive).toBe(true);
    choose('Text qualifier:', '(none)');
    expect(data.qualifier).toBe('');
  });

  it('keeps the last wizard step formats and date type', () => {
    mount(TextToColumnsWizard, {
      ...textToColumnsDataFromSelection(designer),
      step: 3,
    });
    const date = host.querySelector<HTMLInputElement>(
      'input[aria-label="Date:"]',
    )!;
    act(() => date.click());
    expect(data.formats).toEqual([{ format: 'Date', dateType: 'MDY' }]);
    choose('Date type', 'DMY');
    expect(data.formats).toEqual([{ format: 'Date', dateType: 'DMY' }]);
  });

  it('keeps the last wizard step separators and destination editing', () => {
    mount(TextToColumnsWizard, {
      ...textToColumnsDataFromSelection(designer),
      step: 3,
      formats: [{ format: 'Date', dateType: 'DMY' }],
    });
    act(() => findButton('Advanced...').click());
    const separators = host.querySelectorAll<HTMLInputElement>(
      '.gc-t2c-advanced-panel input',
    );
    edit(separators[0], '.');
    edit(separators[1], ',');
    expect(data.formats).toEqual([
      {
        format: 'Date',
        dateType: 'DMY',
        thousandsSeparator: '.',
        decimalSeparator: ',',
      },
    ]);
    edit(
      host.querySelector<HTMLInputElement>('input[aria-label="Destination"]')!,
      '=D4',
    );
    expect(data.destination).toBe('=D4');
    act(() => findButton('Destination').click());
    expect(data.destination).toBe('=A1');
  });

  it('keeps Subtotal typed function and group bindings and native checkboxes', () => {
    mount(SubtotalDialogBody, subtotalDataFromSelection(designer));
    choose('At each change in:', 'Total');
    expect(data.groupColumn).toBe(1);
    expect(data.checked).toEqual([true, false]);
    choose('Use function:', 'Average');
    expect(data.fn).toBe('Average');
    const fields = Array.from(
      host.querySelectorAll<HTMLInputElement>('input[type=checkbox]'),
    );
    expect(fields.map((field) => field.checked)).toEqual([
      true,
      false,
      true,
      false,
      true,
    ]);
    act(() => fields[3].click());
    expect(data.pageBreak).toBe(true);
    act(() => fields[4].click());
    expect(data.summaryBelow).toBe(false);
  });

  it('opens the Validation Highlight icon modal with only the icon choices and close action', () => {
    mount(ValidationHighlightBody, {
      highlightType: 2,
      highlightColor: '#FF0000',
      highlightPosition: 4,
    });
    choose('Position:', 'Top Right');
    expect(data.highlightPosition).toBe(1);
    act(() => findButton('Select Icon').click());
    const icons = dialog('Select Icon');
    expect(
      Array.from(icons.querySelectorAll('button'), (button) =>
        button.getAttribute('aria-label'),
      ),
    ).toEqual([
      'Close',
      'Default',
      'cross',
      'check',
      'warning',
      'info',
      'stop',
      'arrow',
      'dot',
      'star',
    ]);
    expect(icons.textContent).not.toContain('OK');
    expect(icons.textContent).not.toContain('Cancel');
    act(() => findButton('check', icons).click());
    expect(data.highlightImage).toContain('data:image/svg+xml;utf8,');
    expect(data.iconPickerOpen).toBe(false);
  });
});
