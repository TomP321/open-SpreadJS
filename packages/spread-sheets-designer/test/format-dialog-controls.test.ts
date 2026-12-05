// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { englishResources } from '../lib/resources.ts';
import { Designer } from '../lib/designer.ts';
import { FormatDialogContent } from '../lib/dialogs/FormatDialog.tsx';
import { FormatSpinner } from '../lib/dialogs/FormatSpinner.tsx';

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
  vi.restoreAllMocks();
});

function mount(tab: string, initial: Record<string, unknown>) {
  const designer: Designer = Object.assign(Object.create(Designer.prototype), {
    gc: GC,
    dialog: { initialTab: tab },
    resources: englishResources,
    getWorkbook: () => null,
  });
  let data = initial;
  const update = vi.fn((path: string | undefined, value: unknown) => {
    if (!path) throw new Error('Missing binding');
    data = { ...data, [path]: value };
    render();
  });
  const render = () =>
    root.render(createElement(FormatDialogContent, { designer, data, update }));
  act(render);
  return update;
}
function control<T extends HTMLElement>(selector: string): T {
  const el = host.querySelector<T>(selector);
  if (!el) throw new Error('Missing ' + selector);
  return el;
}
function button(
  label: string,
  container: ParentNode = host,
): HTMLButtonElement {
  const el = [...container.querySelectorAll<HTMLButtonElement>('button')].find(
    (item) =>
      (item.getAttribute('aria-label') ?? item.textContent?.trim()) === label,
  );
  if (!el) throw new Error('Missing button ' + label);
  return el;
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

describe('Format Cells Ant Design controls', () => {
  it('commits and clamps decimal input, step buttons and separator checkbox', () => {
    const update = mount('number', { category: 'Number', decimals: 2 });
    const decimals = control<HTMLInputElement>(
      'input[aria-label="Decimal places:"]',
    );
    edit(decimals, '40');
    expect(update).toHaveBeenLastCalledWith('decimals', 30);
    act(() => button('Decrease').click());
    expect(update).toHaveBeenLastCalledWith('decimals', 29);
    const separator = control<HTMLInputElement>('input[type=checkbox]');
    expect(separator.checked).toBe(false);
    act(() => separator.click());
    expect(update).toHaveBeenLastCalledWith('separator', true);
    expect(separator.checked).toBe(true);
  });
  it('keeps a non-finite initial spinner draft stable and accepts a valid correction', () => {
    const update = vi.fn();
    act(() =>
      root.render(
        createElement(FormatSpinner, {
          value: Number.NaN,
          onChange: update,
          ariaLabel: 'Value',
        }),
      ),
    );
    const field = control<HTMLInputElement>('input[aria-label="Value"]');
    expect(field.value).toBe('NaN');
    edit(field, '3');
    expect(update).toHaveBeenLastCalledWith(3);
  });
  it('preserves the combo binding and Tab closes without selecting', () => {
    const update = mount('alignment', { hAlign: 3 });
    const combo = control<HTMLElement>(
      '[role=combobox][aria-label="Horizontal:"]',
    );
    const key = (name: string) =>
      act(() =>
        combo.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: name,
            bubbles: true,
            cancelable: true,
          }),
        ),
      );
    key('ArrowDown');
    key('ArrowDown');
    key('Tab');
    expect(update).not.toHaveBeenCalled();
    key('ArrowDown');
    const list = document.getElementById(
      combo.getAttribute('aria-controls') ?? '',
    );
    const center = [
      ...list!.querySelectorAll<HTMLElement>('[role=option]'),
    ].find((row) => row.textContent === 'Center');
    expect(center).toBeDefined();
    act(() => center!.click());
    expect(update).toHaveBeenLastCalledWith('hAlign', 1);
  });
  it('edits icon rows with numeric dimensions and maintains add/delete bindings', () => {
    const update = mount('decoration', {
      decoration: {
        icons: [{ src: 'icon.png', position: 1, width: 16, height: 16 }],
      },
    });
    expect(control('table[aria-label="Icons"]')).toBeTruthy();
    edit(control<HTMLInputElement>('input[aria-label="Width"]'), '24');
    expect(update).toHaveBeenLastCalledWith('decoration', {
      icons: [{ src: 'icon.png', position: 1, width: 24, height: 16 }],
    });
    act(() => button('Add').click());
    expect(host.querySelectorAll('tbody tr')).toHaveLength(2);
    act(() => button('Delete').click());
    expect(host.querySelectorAll('tbody tr')).toHaveLength(1);
  });
  it('retains palette tokens rather than replacing them with rendered RGB', () => {
    const update = mount('font', {});
    act(() =>
      control<HTMLElement>('[role=combobox][aria-label="Color:"]').click(),
    );
    const option = document.querySelector<HTMLElement>(
      '[role=option][aria-label="Accent 1"]',
    );
    expect(option).not.toBeNull();
    act(() => option!.click());
    expect(update).toHaveBeenLastCalledWith(
      'font',
      expect.objectContaining({ color: 'Accent 1', touched: ['color'] }),
    );
  });
  it('keeps fill changes staged inside the secondary modal until confirmation', () => {
    const update = mount('fill', {});
    act(() => button('Fill Effect...').click());
    const dialog = control<HTMLElement>('[role=dialog]');
    const vertical = dialog.querySelector<HTMLInputElement>(
      'input[aria-label="Vertical"]',
    );
    expect(vertical).not.toBeNull();
    act(() => vertical!.click());
    expect(update).not.toHaveBeenCalled();
    act(() => button('Cancel', dialog).click());
    expect(update).not.toHaveBeenCalled();
    act(() => button('Fill Effect...').click());
    const reopened = control<HTMLElement>('[role=dialog]');
    const verticalAgain = reopened.querySelector<HTMLInputElement>(
      'input[aria-label="Vertical"]',
    )!;
    expect(verticalAgain.checked).toBe(false);
    act(() => verticalAgain.click());
    act(() => button('OK', reopened).click());
    expect(update).toHaveBeenLastCalledWith(
      'fill',
      expect.objectContaining({
        gradientState: expect.objectContaining({ shading: 'Vertical' }),
        gradient: expect.objectContaining({ degree: 0 }),
      }),
    );
  });
});
