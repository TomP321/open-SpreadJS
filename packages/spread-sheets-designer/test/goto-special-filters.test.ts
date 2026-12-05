// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Designer } from '../lib/designer.ts';
import { GoToSpecialBody } from '../lib/dialogs/GoToDialogs.tsx';
import { T } from '../lib/dialogs/t.ts';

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

describe('Go To Special filter checkboxes', () => {
  it('preserves disabled row Tab stops, localized labels, bindings and keyboard/click activation', () => {
    const designer: Designer = Object.create(Designer.prototype);
    let data: Record<string, unknown> = { option: 'notes', text: false };
    const update = vi.fn((path: string | undefined, value: unknown) => {
      if (!path) return;
      data = { ...data, [path]: value };
      root.render(createElement(GoToSpecialBody, { designer, data, update }));
    });
    act(() =>
      root.render(createElement(GoToSpecialBody, { designer, data, update })),
    );
    const filters = Array.from(
      host.querySelectorAll<HTMLInputElement>('input[type="checkbox"]'),
    );
    const rows = filters.map((filter) =>
      filter.closest<HTMLElement>('[tabindex="0"]')!,
    );
    expect(filters.map((filter) => filter.getAttribute('aria-label'))).toEqual([
      T('numbers', 'Numbers'),
      T('text', 'Text'),
      T('logicals', 'Logicals'),
      T('errors', 'Errors'),
    ]);
    expect(filters.map((filter) => filter.checked)).toEqual([
      true,
      false,
      true,
      true,
    ]);
    expect(
      filters.every((filter) => filter.disabled && filter.tabIndex === -1),
    ).toBe(true);
    expect(new Set(rows).size).toBe(4);
    for (const row of rows) {
      expect(row.tabIndex).toBe(0);
      act(() => row.focus());
      expect(document.activeElement).toBe(row);
      expect(press(row, ' ')).toBe(false);
      expect(press(row, 'Enter')).toBe(false);
      act(() => row.click());
    }
    act(() => filters[0].click());
    expect(update).not.toHaveBeenCalled();

    const choose = (label: string): void => {
      const radio = Array.from(
        host.querySelectorAll<HTMLInputElement>('input[type="radio"]'),
      ).find((item) => item.getAttribute('aria-label') === label)!;
      act(() => radio.click());
    };
    choose(T('constants', 'Constants'));
    expect(filters.every((filter) => !filter.disabled)).toBe(true);
    expect(press(rows[0], ' ')).toBe(true);
    expect(update).toHaveBeenLastCalledWith('numbers', false);
    expect(press(rows[1], 'Enter')).toBe(true);
    expect(update).toHaveBeenLastCalledWith('text', true);
    act(() => filters[2].click());
    expect(update).toHaveBeenLastCalledWith('logicals', false);
    act(() => filters[3].closest('label')!.click());
    expect(update).toHaveBeenLastCalledWith('errors', false);
    expect(update).toHaveBeenCalledTimes(5);
    choose(T('formulas', 'Formulas'));
    expect(filters.every((filter) => !filter.disabled)).toBe(true);
    expect(filters.map((filter) => filter.checked)).toEqual([
      false,
      true,
      false,
      false,
    ]);
    choose(T('blanks', 'Blanks'));
    expect(filters.every((filter) => filter.disabled)).toBe(true);
    expect(rows.every((row) => row.tabIndex === 0)).toBe(true);
    expect(filters.map((filter) => filter.checked)).toEqual([
      false,
      true,
      false,
      false,
    ]);
  });
});
