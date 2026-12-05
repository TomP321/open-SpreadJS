// @vitest-environment jsdom
import { act, createElement, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DialogCombo } from '../lib/dialogs/DialogCombo.tsx';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
const options = [
  { text: 'Alpha', value: 10 },
  { text: 'Beta', value: 20 },
  { text: 'Gamma', value: 30 },
];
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

function field(): HTMLElement {
  const element = host.querySelector<HTMLElement>(
    '[role=combobox][aria-label="Choice"]',
  );
  if (!element) throw new Error('Missing combo');
  return element;
}
function press(key: string): KeyboardEvent {
  const keyCodes: Record<string, number> = {
    Tab: 9,
    Enter: 13,
    Escape: 27,
    ' ': 32,
    End: 35,
    Home: 36,
    ArrowUp: 38,
    ArrowDown: 40,
  };
  const event = new KeyboardEvent('keydown', {
    key,
    keyCode: keyCodes[key],
    bubbles: true,
    cancelable: true,
  });
  act(() => field().dispatchEvent(event));
  return event;
}
function active(): HTMLElement | null {
  return document.getElementById(
    field().getAttribute('aria-activedescendant') ?? '',
  );
}
function expanded(): string | null {
  return field().getAttribute('aria-expanded');
}
function renderCombo(onChange = vi.fn(), disabled = false): void {
  act(() =>
    root.render(
      createElement(DialogCombo, {
        value: '20',
        options,
        ariaLabel: 'Choice',
        onChange,
        disabled,
      }),
    ),
  );
}

describe('Ant Design dialog combo', () => {
  it('starts on the selected option, clamps arrows, supports Home/End and commits only on Enter/Space', () => {
    const onChange = vi.fn();
    const Fixture = () => {
      const [value, setValue] = useState<unknown>('20');
      return createElement(DialogCombo, {
        value,
        options,
        ariaLabel: 'Choice',
        onChange: (next) => {
          onChange(next);
          setValue(next);
        },
      });
    };
    act(() => root.render(createElement(Fixture)));
    act(() => field().focus());
    expect(field().tabIndex).toBe(0);
    expect(field().textContent).toBe('Beta');
    press('ArrowDown');
    expect(expanded()).toBe('true');
    const list = document.getElementById(
      field().getAttribute('aria-controls') ?? '',
    );
    expect(list?.getAttribute('role')).toBe('listbox');
    expect(list?.getAttribute('aria-label')).toBe('Choice');
    expect(
      [...list!.querySelectorAll('[role=option]')].map(
        (option) => option.textContent,
      ),
    ).toEqual(['Alpha', 'Beta', 'Gamma']);
    expect(active()?.textContent).toBe('Beta');
    expect(active()?.getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(field());
    press('ArrowDown');
    press('ArrowDown');
    expect(active()?.textContent).toBe('Gamma');
    expect(active()?.getAttribute('aria-selected')).toBe('false');
    press('Home');
    press('ArrowUp');
    expect(active()?.textContent).toBe('Alpha');
    press('End');
    expect(active()?.textContent).toBe('Gamma');
    expect(onChange).not.toHaveBeenCalled();
    expect(press('Enter').defaultPrevented).toBe(true);
    expect(onChange).toHaveBeenCalledExactlyOnceWith(30);
    expect(expanded()).toBe('false');
    expect(field().textContent).toBe('Gamma');
    press(' ');
    press(' ');
    expect(onChange).toHaveBeenCalledTimes(1);
    press('Enter');
    press('Home');
    press(' ');
    expect(onChange).toHaveBeenLastCalledWith(10);
  });

  it('Tab closes without committing or preventing navigation, Escape does not reach the dialog', () => {
    const onChange = vi.fn();
    renderCombo(onChange);
    act(() => field().focus());
    const seen = vi.fn();
    document.addEventListener('keydown', seen);
    try {
      press('ArrowUp');
      press('Home');
      expect(press('Tab').defaultPrevented).toBe(false);
      expect(expanded()).toBe('false');
      expect(onChange).not.toHaveBeenCalled();
      expect(seen).toHaveBeenCalledTimes(1);
      press('Enter');
      press('End');
      expect(press('Escape').defaultPrevented).toBe(true);
      expect(expanded()).toBe('false');
      expect(seen).toHaveBeenCalledTimes(1);
      expect(onChange).not.toHaveBeenCalled();
      expect(document.activeElement).toBe(field());
    } finally {
      document.removeEventListener('keydown', seen);
    }
  });

  it('caret click, pointer selection, repeated current choice, outside click and disabled', () => {
    const onChange = vi.fn();
    renderCombo(onChange);
    const caret = host.querySelector<HTMLButtonElement>(
      'button:not([role=combobox])[aria-label="Choice"]',
    )!;
    expect(caret.tabIndex).toBe(-1);
    act(() => caret.click());
    expect(expanded()).toBe('true');
    expect(document.activeElement).toBe(field());
    act(() => active()!.click());
    expect(onChange).not.toHaveBeenCalled();
    expect(expanded()).toBe('false');
    act(() => field().click());
    const last = Array.from(
      document.querySelectorAll<HTMLElement>('[role=option]'),
    ).find((item) => item.textContent === 'Gamma')!;
    act(() =>
      last.dispatchEvent(new MouseEvent('mouseover', { bubbles: true })),
    );
    expect(active()).toBe(last);
    act(() => last.click());
    expect(onChange).toHaveBeenCalledExactlyOnceWith(30);
    act(() => field().click());
    act(() =>
      document.body.dispatchEvent(
        new MouseEvent('mousedown', { bubbles: true }),
      ),
    );
    expect(expanded()).toBe('false');
    renderCombo(onChange, true);
    expect(field().tabIndex).toBe(-1);
    expect(field()).toHaveProperty('disabled', true);
    expect(caret.disabled).toBe(true);
    press('ArrowDown');
    expect(expanded()).toBe('false');
  });
});
