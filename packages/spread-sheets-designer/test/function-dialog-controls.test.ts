// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Designer } from '../lib/designer.ts';
import { DialogHost } from '../lib/dialogs/DialogHost.tsx';
import type { DialogState } from '../lib/designer-api.ts';
import {
  allCategory,
  categoryList,
  dialogCategories,
  functionCategoryDisplay,
  recommendedCategory,
} from '../lib/function-library.ts';
import { englishResources } from '../lib/resources.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
let host: HTMLElement;
let root: Root;
let designer: Designer;

beforeEach(() => {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  designer = Object.assign(Object.create(Designer.prototype), {
    resources: englishResources,
    invalidate: vi.fn(),
    closeDialog: vi.fn(),
    openFunctionArguments: vi.fn(),
  });
  designer.functionArgumentPicker = (index, done) => {
    designer._rangePick = index < 0 ? null : { index, done };
  };
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

function mount(
  type: string,
  data: Record<string, unknown>,
  name: string,
): DialogState {
  const entry: DialogState = {
    name,
    nonce: 0,
    data,
    template: { templateName: name, title: 'Function', content: [{ type }] },
  };
  act(() => root.render(createElement(DialogHost, { designer, entry })));
  return entry;
}
function edit(label: string, value: string): void {
  const field = host.querySelector<HTMLInputElement>(
    `input[aria-label="${label}"]`,
  )!;
  act(() => {
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )!.set!.call(field, value);
    field.dispatchEvent(new Event('input', { bubbles: true }));
  });
}
function options(label: string): HTMLElement[] {
  return [
    ...host.querySelectorAll<HTMLElement>(
      `[role=listbox][aria-label="${label}"] [role=option]`,
    ),
  ];
}
function key(element: HTMLElement, name: string): void {
  act(() =>
    element.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: name,
        bubbles: true,
        cancelable: true,
      }),
    ),
  );
}

describe('Ant Design function dialogs', () => {
  it('searches, selects a category and function by keyboard, opens arguments and clears search', () => {
    const entry = mount(
      'InsertFunctionEditor',
      { category: allCategory },
      'insertFunctionDialogTemplate',
    );
    const search = host.querySelector<HTMLInputElement>(
      'input[aria-label="Search for a function:"]',
    )!;
    expect(document.activeElement).toBe(search);
    const categories = options('Function Category:');
    expect(categories.map((row) => row.textContent)).toEqual(
      dialogCategories('').map((name) =>
        functionCategoryDisplay(englishResources, name),
      ),
    );
    expect(options('Function List:').length).toBeLessThan(
      categoryList(allCategory).length,
    );
    edit('Search for a function:', 'xlookup');
    expect(entry.data.category).toBe(recommendedCategory);
    expect(entry.data.function).toBe('XLOOKUP');
    expect(options('Function List:').map((row) => row.textContent)).toEqual([
      'XLOOKUP',
    ]);
    act(() =>
      options('Function List:')[0].dispatchEvent(
        new MouseEvent('dblclick', { bubbles: true }),
      ),
    );
    expect(designer.openFunctionArguments).toHaveBeenCalledExactlyOnceWith(
      'XLOOKUP',
    );
    const clear = host.querySelector<HTMLButtonElement>(
      'button[aria-label="Clear"]',
    )!;
    act(() => clear.click());
    expect(entry.data.search).toBe('');
    expect(entry.data.category).toBe(allCategory);
    const first = options('Function Category:')[0];
    act(() => first.focus());
    key(first, 'ArrowDown');
    expect(entry.data.category).toBe(dialogCategories('')[1]);
    expect(document.activeElement).toBe(options('Function Category:')[1]);
    const functions = options('Function List:');
    expect(functions.length).toBeGreaterThan(1);
    act(() => functions[0].focus());
    key(functions[0], 'ArrowDown');
    expect(entry.data.function).toBe(
      categoryList(String(entry.data.category))[1],
    );
    expect(designer.closeDialog).not.toHaveBeenCalled();
  });

  it('preserves argument text, range selection, preview and picker cleanup', () => {
    const entry = mount(
      'FunctionArgumentsEditor',
      { function: 'SUM', args: ['=1', ''] },
      'moreFunctionDialogTemplate',
    );
    const first = host.querySelector<HTMLInputElement>(
      'input[aria-label="number1"]',
    )!;
    expect(first.value).toBe('=1');
    expect(document.activeElement).toBe(first);
    expect(designer._rangePick?.index).toBe(0);
    const second = host.querySelector<HTMLInputElement>(
      'input[aria-label="number2"]',
    )!;
    expect(second.value).toBe('=');
    edit('number2', '=2');
    const picker = host.querySelector<HTMLButtonElement>(
      'button[aria-label="number2"]',
    )!;
    key(picker, ' ');
    expect(designer._rangePick?.index).toBe(1);
    expect(picker.getAttribute('aria-pressed')).toBe('true');
    act(() => designer._rangePick?.done('B2:C3'));
    expect(entry.data.args).toEqual(['=1', '=B2:C3']);
    expect(second.value).toBe('=B2:C3');
    expect(host.textContent).toContain('Formula = SUM(1,B2:C3)');
    key(picker, 'Enter');
    expect(designer._rangePick).toBeNull();
    expect(designer.closeDialog).not.toHaveBeenCalled();
    act(() => first.focus());
    act(() => root.render(null));
    expect(designer._rangePick).toBeNull();
  });
});
