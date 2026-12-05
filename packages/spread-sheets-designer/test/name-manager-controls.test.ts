// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { Designer } from '../lib/designer.ts';
import { DialogHost } from '../lib/dialogs/DialogHost.tsx';
import type { DialogState } from '../lib/designer-api.ts';
import { englishResources } from '../lib/resources.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
let host: HTMLElement;
let root: Root;
let designer: Designer;
let workbook: InstanceType<typeof GC.Spread.Sheets.Workbook>;
let entry: DialogState;

beforeEach(() => {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  workbook = new GC.Spread.Sheets.Workbook();
  workbook.addCustomName('Budget', '=42', 0, 0, 'Workbook value');
  workbook.getActiveSheet().addCustomName('Totals', '=7', 0, 0, 'Sheet value');
  designer = Object.assign(Object.create(Designer.prototype), {
    gc: GC,
    getWorkbook: () => workbook,
    resources: englishResources,
    invalidate: vi.fn(),
    closeDialog: vi.fn(),
    showNewName: vi.fn(),
    confirmDeleteName: vi.fn(),
  });
  entry = {
    name: 'nameManagerDialogTemplate',
    nonce: 0,
    data: {},
    template: {
      templateName: 'nameManagerDialogTemplate',
      title: 'Name Manager',
      content: [{ type: 'NameManager' }],
    },
  };
  mount();
});
afterEach(() => {
  act(() => root.unmount());
  workbook.destroy();
  host.remove();
});

function mount(): void {
  act(() => root.render(createElement(DialogHost, { designer, entry })));
}
function rows(): HTMLElement[] {
  return [
    ...host.querySelectorAll<HTMLElement>(
      '[role=listbox][aria-label="Name Manager"] [role=option]',
    ),
  ];
}
function names(): string[] {
  return rows().map((row) => row.querySelector('td')!.textContent!);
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
function button(label: string): HTMLButtonElement {
  return host.querySelector<HTMLButtonElement>(
    `button[aria-label="${label}"]`,
  )!;
}

describe('Ant Design Name Manager controls', () => {
  it('preserves value columns, sorting, selection and edit/delete actions', () => {
    expect(names()).toEqual(['Budget', 'Totals']);
    expect(rows()[0].textContent).toContain('42');
    expect(rows()[1].textContent).toContain('7');
    expect(document.activeElement).toBe(button('New...'));
    key(button('New...'), 'Enter');
    expect(designer.showNewName).toHaveBeenCalledWith();
    const header = host.querySelector<HTMLElement>('[aria-label="Name sort"]')!;
    act(() => header.click());
    expect(entry.data.sort).toEqual({ key: 'name', direction: 1 });
    act(() => header.click());
    expect(entry.data.sort).toEqual({ key: 'name', direction: -1 });
    expect(names()).toEqual(['Totals', 'Budget']);
    key(rows()[0], 'ArrowDown');
    expect(entry.data.selected).toBe('Budget');
    expect(document.activeElement).toBe(rows()[1]);
    expect(rows()[1].getAttribute('aria-selected')).toBe('true');
    key(rows()[1], 'Enter');
    expect(designer.showNewName).toHaveBeenLastCalledWith('Budget');
    act(() => button('Edit...').click());
    expect(designer.showNewName).toHaveBeenLastCalledWith('Budget');
    act(() => button('Delete').click());
    expect(designer.confirmDeleteName).toHaveBeenCalledWith('Budget');
    expect(designer.closeDialog).not.toHaveBeenCalled();
  });

  it('preserves filter options, commits only on explicit selection, and reflects live names', () => {
    const combo = host.querySelector<HTMLElement>(
      '[role=combobox][aria-label="Filter with:"]',
    )!;
    expect(combo.textContent).toBe('Filter');
    key(combo, 'Enter');
    key(combo, 'ArrowDown');
    key(combo, 'Escape');
    expect(entry.data.filter).toBeUndefined();
    expect(designer.closeDialog).not.toHaveBeenCalled();
    key(combo, 'Enter');
    key(combo, 'ArrowDown');
    key(combo, 'Enter');
    expect(entry.data.filter).toBe('Workbook');
    expect(names()).toEqual(['Budget']);
    key(combo, 'Enter');
    key(combo, 'Enter');
    expect(entry.data.filter).toBe('Clear');
    expect(names()).toEqual(['Budget', 'Totals']);
    workbook.addCustomName('Extra', '=3', 0, 0);
    mount();
    expect(names()).toEqual(['Budget', 'Extra', 'Totals']);
  });
});
