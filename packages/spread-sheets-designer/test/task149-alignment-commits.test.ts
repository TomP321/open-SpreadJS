// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 149 dialog-commit semantics, measured on the trial at apps/designer-compare
 * `?side=official&platform=win` (battery `ex/fc-alignment h-general`, `v-top`, `indent-abc`):
 * picking the option a combo already shows is a no-op (nothing is written on OK), and an edited
 * dialog field must be visible to the OK submit in the same event turn — the OK click blurs the
 * focused editor right before the submit, so `dialog.data` (what `closeDialog` submits) is
 * republished synchronously by every update, not only after the next render.
 */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CustomSelect } from '../lib/dialogs/custom-widgets.tsx';
import { DialogHost } from '../lib/dialogs/DialogHost.tsx';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let host: HTMLElement;
beforeEach(() => {
  host = document.createElement('div');
  document.body.append(host);
});
afterEach(() => {
  host.remove();
});

function openCombo(label: string): HTMLElement {
  const field = Array.from(host.querySelectorAll('[role=combobox]')).find(
    (e) => e.getAttribute('aria-label') === label,
  ) as HTMLElement;
  act(() => {
    field.dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true }),
    );
  });
  return field;
}

const pickOption = (text: string): void => {
  const option = Array.from(document.querySelectorAll('[role=option]')).find(
    (e) => (e.textContent || '').trim() === text,
  ) as HTMLElement;
  act(() => {
    option.dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true }),
    );
  });
};

describe('combo pick is a no-op when the value does not change (ex/fc-alignment h-general, v-top)', () => {
  it('picking the already-selected option fires no change event', () => {
    const seen: unknown[] = [];
    const root = createRoot(host);
    act(() => {
      root.render(
        React.createElement(CustomSelect, {
          value: 3,
          ariaLabel: 'Horizontal:',
          options: [
            { text: 'General', value: 3 },
            { text: 'Left', value: 0 },
            { text: 'Center', value: 1 },
          ],
          onChange: (next: unknown) => seen.push(next),
        }),
      );
    });
    openCombo('Horizontal:');
    pickOption('General');
    expect(seen).toEqual([]); // the trial writes no style for "General" on top of a General cell
    openCombo('Horizontal:'); // the pick closed the popup, like on the trial
    pickOption('Center');
    expect(seen).toEqual([1]);
    root.unmount();
  });
});

describe('edited dialog data reaches the OK submit in the same turn (ex/fc-alignment indent-abc)', () => {
  it('an input event republishes dialog.data with its __touched marker before any render turn', () => {
    const template: any = {
      title: 'Commit probe',
      content: [
        { type: 'TextEditor', bindingPath: 'note', className: 'probe-input' },
      ],
      buttons: [{ text: 'OK', buttonType: 'Ok' }],
    };
    const data: any = { note: '' };
    const designer: any = {
      dialog: { name: 'commitProbe', template, data },
      resources: {},
      closeDialog: vi.fn(),
      invalidate: vi.fn(),
    };
    const root = createRoot(host);
    act(() => {
      root.render(React.createElement(DialogHost, { designer } as any));
    });
    const input = host.querySelector('input.probe-input') as HTMLInputElement;
    // No act(): blur-before-OK dispatches the editor event and the submit in one turn.
    input.focus();
    const setter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )!.set!;
    setter.call(input, 'x');
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect((designer.dialog.data as any).note).toBe('x');
    expect((designer.dialog.data as any).__touched).toEqual(['note']);
    act(() => undefined); // flush the React bookkeeping for a clean unmount
    root.unmount();
  });
});
