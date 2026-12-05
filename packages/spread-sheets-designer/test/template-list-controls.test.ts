// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Designer } from '../lib/designer.ts';
import { DialogHost } from '../lib/dialogs/DialogHost.tsx';
import type { DialogState } from '../lib/designer-api.ts';
import type { IComponentRenderType } from '../lib/types.ts';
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
  });
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

function mount(
  component: IComponentRenderType,
  data: Record<string, unknown>,
  name = 'listDialog',
): DialogState {
  const entry: DialogState = {
    name,
    nonce: 0,
    data,
    template: { templateName: name, title: 'Lists', content: [component] },
  };
  act(() => root.render(createElement(DialogHost, { designer, entry })));
  return entry;
}
function rows(): HTMLElement[] {
  return [...host.querySelectorAll<HTMLElement>('[role=option]')];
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
function click(element: HTMLElement, init?: MouseEventInit): void {
  act(() =>
    element.dispatchEvent(new MouseEvent('click', { bubbles: true, ...init })),
  );
}

describe('Ant Design template collections', () => {
  it('retains typed List bindings, focus, arrow navigation, Space and default Enter', () => {
    const entry = mount(
      { type: 'List', bindingPath: 'selection', itemsPath: 'items' },
      {
        selection: 1,
        items: [
          { text: 'One', value: 1 },
          { text: 'Two', value: 2 },
          { text: 'Three', value: 3 },
        ],
      },
    );
    expect(rows().map((row) => row.textContent)).toEqual([
      'One',
      'Two',
      'Three',
    ]);
    expect(document.activeElement).toBe(rows()[0]);
    expect(rows().map((row) => row.tabIndex)).toEqual([0, 0, 0]);
    key(rows()[0], 'ArrowDown');
    expect(entry.data.selection).toBe(2);
    expect(document.activeElement).toBe(rows()[1]);
    expect(rows()[1].getAttribute('aria-selected')).toBe('true');
    key(rows()[2], ' ');
    expect(entry.data.selection).toBe(3);
    key(rows()[2], 'Enter');
    expect(designer.closeDialog).toHaveBeenCalledExactlyOnceWith(
      'listDialog',
      true,
    );
  });

  it('includes the move-to-end choice, preserves the selected sheet and keyboard binding', () => {
    const entry = mount(
      { type: 'MoveOrCopySheetList' },
      { names: ['First', 'Second'], before: 'Second' },
      'moveOrCopySheetDialog',
    );
    expect(
      host.querySelector('[role=listbox]')?.getAttribute('aria-label'),
    ).toBe('Before sheet:');
    expect(rows().map((row) => row.textContent)).toEqual([
      'First',
      'Second',
      '(move to end)',
    ]);
    expect(rows()[1].getAttribute('aria-selected')).toBe('true');
    key(rows()[1], 'ArrowDown');
    expect(entry.data.before).toBe('(move to end)');
    click(rows()[0]);
    expect(entry.data.before).toBe('First');
  });

  it('preserves Go To names, reference selection and arrow focus without submitting', () => {
    const entry = mount(
      { type: 'GoToEditor' },
      { names: ['Budget', 'Totals'], reference: 'A1' },
      'gotoDialogTemplate',
    );
    expect(rows().map((row) => row.textContent)).toEqual(['Budget', 'Totals']);
    key(rows()[0], 'ArrowDown');
    expect(entry.data.reference).toBe('Totals');
    expect(rows()[1].getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(rows()[1]);
    expect(designer.closeDialog).not.toHaveBeenCalled();
  });

  it('preserves Unhide range selection, control toggling and cursor-only arrows', () => {
    const entry = mount(
      { type: 'UnhideSheetList' },
      { names: ['A', 'B', 'C', 'D'], selected: ['A'] },
    );
    const listbox = host.querySelector<HTMLElement>('[role=listbox]')!;
    expect(listbox.getAttribute('aria-multiselectable')).toBe('true');
    expect(listbox.tabIndex).toBe(0);
    click(rows()[1]);
    click(rows()[3], { shiftKey: true });
    expect(entry.data.selected).toEqual(['B', 'C', 'D']);
    click(rows()[2], { ctrlKey: true });
    expect(entry.data.selected).toEqual(['B', 'D']);
    key(listbox, 'Home');
    key(listbox, 'ArrowDown');
    expect(entry.data.selected).toEqual(['B', 'D']);
    key(listbox, ' ');
    expect(entry.data.selected).toEqual(['D']);
    key(listbox, 'End');
    key(listbox, ' ');
    expect(entry.data.selected).toEqual([]);
    expect(designer.closeDialog).not.toHaveBeenCalled();
  });
});
