// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Designer } from '../lib/designer.ts';
import { englishResources } from '../lib/resources.ts';
import { DialogHost, ValidationCriteria } from '../lib/dialogs/DialogHost.tsx';
import { FindOptions, FindOptionsRow } from '../lib/dialogs/FindDialog.tsx';
import { CellTypeSettingRow } from '../lib/dialogs/CellTypeSettingRow.tsx';
import { SparklineFieldRow } from '../lib/dialogs/SparklineFieldRow.tsx';
import {
  NewTableStyleBody,
  NewPivotStyleBody,
} from '../lib/dialogs/TableStyleDialogs.tsx';
import type { DialogState } from '../lib/designer-api.ts';
import type { IComponentRenderType } from '../lib/types.ts';
import { stubCanvas2d } from './canvas-stub.js';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
let host: HTMLElement;
let root: Root;
let designer: Designer;
beforeEach(() => {
  stubCanvas2d();
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  designer = Object.assign(Object.create(Designer.prototype), {
    resources: englishResources,
    getWorkbook: () => null,
    invalidate: vi.fn(),
    closeDialog: vi.fn(),
  });
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

function key(field: HTMLElement, name: string): void {
  act(() =>
    field.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: name,
        bubbles: true,
        cancelable: true,
      }),
    ),
  );
}
function combo(label: string): HTMLButtonElement {
  const field = host.querySelector<HTMLButtonElement>(
    `[role=combobox][aria-label="${label}"]`,
  );
  if (!field) throw new Error('Missing combo ' + label);
  return field;
}
function choose(
  label: string,
  value: string,
  expectedOptions?: string[],
): void {
  const field = combo(label);
  key(field, 'ArrowDown');
  const list = document.getElementById(
    field.getAttribute('aria-controls') ?? '',
  );
  const options = [...list!.querySelectorAll<HTMLElement>('[role=option]')];
  if (expectedOptions)
    expect(options.map((option) => option.textContent)).toEqual(
      expectedOptions,
    );
  const selected = options.find((option) => option.textContent === value);
  expect(selected).toBeDefined();
  act(() => selected!.click());
}
function mountTemplate(
  content: IComponentRenderType[],
  data: Record<string, unknown>,
): DialogState {
  const entry: DialogState = {
    name: 'comboTest',
    nonce: 0,
    data,
    template: { templateName: 'comboTest', title: 'Test', content },
  };
  act(() => root.render(createElement(DialogHost, { designer, entry })));
  return entry;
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

describe('remaining template and dialog combos', () => {
  it('retains typed template option values, initial focus and default-dialog isolation', () => {
    const entry = mountTemplate(
      [
        {
          type: 'ComboBox',
          bindingPath: 'test',
          ariaLabel: 'Test Combo',
          items: [
            { text: 'First', value: 1 },
            { text: 'Second', value: 2 },
          ],
        },
        { type: 'LineStylePicker', bindingPath: 'line' },
      ],
      { test: 1, line: 'thin' },
    );
    const field = combo('Test Combo');
    expect(document.activeElement).toBe(field);
    key(field, 'Enter');
    key(field, 'ArrowDown');
    key(field, 'Tab');
    expect(entry.data.test).toBe(1);
    choose('Test Combo', 'Second', ['First', 'Second']);
    expect(entry.data.test).toBe(2);
    const line = host.querySelector<HTMLElement>(
      '[role=combobox]:not([aria-label="Test Combo"])',
    )!;
    key(line, 'ArrowDown');
    key(line, 'ArrowDown');
    key(line, 'Enter');
    expect(entry.data.line).toBe('medium');
    expect(designer.closeDialog).not.toHaveBeenCalled();
  });

  it('retains the validation allow options, disabled Data combo and numeric operator binding', () => {
    const update = vi.fn();
    const render = (validationType: string) =>
      act(() =>
        root.render(
          createElement(ValidationCriteria, {
            designer,
            update,
            data: { validationType, operator: 6 },
          }),
        ),
      );
    render('Any value');
    expect(combo('Data:').disabled).toBe(true);
    const allow = combo('Allow:');
    key(allow, 'ArrowDown');
    const options = [
      ...document
        .getElementById(allow.getAttribute('aria-controls') ?? '')!
        .querySelectorAll<HTMLElement>('[role=option]'),
    ];
    expect(options).toHaveLength(7);
    expect(options[6].textContent).toBe('Custom');
    act(() => options[6].click());
    expect(update).toHaveBeenLastCalledWith('validationType', 'Custom');
    render('Whole number');
    expect(combo('Data:').disabled).toBe(false);
    choose('Data:', 'equal to');
    expect(update).toHaveBeenLastCalledWith('operator', 0);
  });

  it('preserves Find scope, search direction and look-in bindings', () => {
    const data = {
      optionsOpen: true,
      within: 'sheet',
      searchOrder: 'rows',
      lookIn: 'formulas',
    };
    const update = vi.fn();
    act(() =>
      root.render(
        createElement(
          'div',
          null,
          createElement(FindOptionsRow, { data, update, designer }),
          createElement(FindOptions, { data, update, designer }),
        ),
      ),
    );
    choose('Within:', 'WorkBook');
    expect(update).toHaveBeenLastCalledWith('within', 'workbook');
    choose('Search:', 'By Columns');
    expect(update).toHaveBeenLastCalledWith('searchOrder', 'columns');
    choose('Look in:', 'Cell Tags');
    expect(update).toHaveBeenLastCalledWith('lookIn', 'cellTags');
  });

  it('retains cell type checkbox Space and pointer behavior and string options', () => {
    const update = vi.fn();
    act(() =>
      root.render(
        createElement(
          'div',
          null,
          createElement(CellTypeSettingRow, {
            fieldKey: 'disabled',
            value: false,
            update,
          }),
          createElement(CellTypeSettingRow, {
            fieldKey: 'direction',
            value: 'horizontal',
            update,
          }),
          createElement(CellTypeSettingRow, {
            fieldKey: 'checkBoxType',
            value: 'checkBox',
            update,
          }),
        ),
      ),
    );
    const checkbox = host.querySelector<HTMLInputElement>(
      'input[type=checkbox][aria-label="Disabled:"]',
    )!;
    expect(checkbox.tabIndex).toBe(-1);
    key(checkbox, ' ');
    expect(update).toHaveBeenLastCalledWith('disabled', true);
    act(() => checkbox.click());
    expect(update).toHaveBeenLastCalledWith('disabled', true);
    choose('Direction:', 'Vertical');
    expect(update).toHaveBeenLastCalledWith('direction', 'vertical');
    choose('CheckBox Type:', 'RadioButton');
    expect(update).toHaveBeenLastCalledWith('checkBoxType', 'radioButton');
  });

  it('preserves string formula tokens for sparkline choice fields', () => {
    const update = vi.fn();
    act(() =>
      root.render(
        createElement(SparklineFieldRow, {
          designer,
          update,
          value: '0',
          field: {
            key: 'direction',
            label: 'Direction:',
            kind: 'select',
            def: '0',
            options: [
              { text: 'Horizontal', value: '0' },
              { text: 'Vertical', value: '1' },
            ],
          },
        }),
      ),
    );
    choose('Direction:', 'Vertical');
    expect(update).toHaveBeenCalledExactlyOnceWith('fields.direction', '1');
  });

  it('retains the table and pivot stripe size options and numeric binding', () => {
    const update = vi.fn();
    for (const [Body, element] of [
      [NewTableStyleBody, 1],
      [NewPivotStyleBody, 3],
    ] as const) {
      act(() =>
        root.render(
          createElement(Body, { designer, data: { element }, update }),
        ),
      );
      choose('Stripe Size', '4', ['1', '2', '3', '4', '5', '6', '7']);
      expect(update).toHaveBeenLastCalledWith('sizes.firstColumnStripSize', 4);
    }
  });

  it('preserves string format codes and numeric decimal places in the generic number options', () => {
    const entry = mountTemplate([{ type: 'NumberOptions' }], {
      category: 'Number',
      formatCode: '0.00',
      decimalPlaces: 2,
    });
    const code = host.querySelector<HTMLInputElement>('.gc-format-code-input')!;
    const decimals = host.querySelector<HTMLInputElement>(
      '.gc-format-decimal-input',
    )!;
    expect(code.value).toBe('0.00');
    expect(decimals.value).toBe('2');
    edit(code, '#,##0');
    expect(entry.data.formatCode).toBe('#,##0');
    edit(decimals, '3');
    expect(entry.data.decimalPlaces).toBe(3);
  });

  it('preserves zoom radio navigation and custom numeric editing', () => {
    const entry = mountTemplate([{ type: 'ZoomMagnification' }], {
      choice: '100',
      custom: 120,
    });
    const radios = [
      ...host.querySelectorAll<HTMLInputElement>('input[type=radio]'),
    ];
    expect(radios).toHaveLength(7);
    expect(radios.every((radio) => radio.tabIndex === 0)).toBe(true);
    expect(radios[1].checked).toBe(true);
    const custom = host.querySelector<HTMLInputElement>('input[type=number]')!;
    expect(custom.disabled).toBe(true);
    key(radios[1], 'ArrowDown');
    expect(entry.data.choice).toBe('75');
    expect(document.activeElement).toBe(radios[2]);
    key(radios[6], ' ');
    expect(entry.data.choice).toBe('custom');
    expect(custom.disabled).toBe(false);
    edit(custom, '125');
    expect(entry.data.custom).toBe(125);
    key(radios[6], 'ArrowDown');
    expect(entry.data.choice).toBe('200');
    expect(custom.disabled).toBe(true);
  });
});
