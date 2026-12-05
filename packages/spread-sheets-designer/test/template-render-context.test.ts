// @vitest-environment jsdom
import { StrictMode, act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { it, expect, vi } from 'vitest';
import { Designer } from '../lib/designer.ts';
import type { DialogState } from '../lib/designer-api.ts';
import { DialogHost } from '../lib/dialogs/DialogHost.tsx';
import { englishResources } from '../lib/resources.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

function entry(name: string, value: string): DialogState {
  return {
    name,
    nonce: 0,
    data: { value, other: `${value} second`, activeTab: 'a' },
    template: {
      templateName: name,
      title: name,
      modal: false,
      content: [
        {
          type: 'Container',
          children: [
            {
              type: 'TabControl',
              items: [
                {
                  key: 'a',
                  text: 'First',
                  children: [
                    {
                      type: 'GroupBox',
                      children: [{ type: 'TextEditor', bindingPath: 'value' }],
                    },
                  ],
                },
                {
                  key: 'b',
                  text: 'Second',
                  children: [{ type: 'TextEditor', bindingPath: 'other' }],
                },
              ],
            },
          ],
        },
      ],
    },
  };
}

it('isolates nested template editors and tabs across simultaneous dialog hosts', () => {
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  const designer = Object.assign(Object.create(Designer.prototype), {
    resources: englishResources,
    closeDialog: vi.fn(),
    invalidate: vi.fn(),
  });
  const first = entry('First dialog', 'Alpha');
  const second = entry('Second dialog', 'Beta');
  try {
    act(() =>
      root.render(
        createElement(
          StrictMode,
          null,
          createElement(DialogHost, { designer, entry: first }),
          createElement(DialogHost, { designer, entry: second }),
        ),
      ),
    );
    const dialogs = host.querySelectorAll<HTMLElement>('[role=dialog]');
    const firstInput = dialogs[0]!.querySelector<HTMLInputElement>('input')!;
    expect(firstInput.value).toBe('Alpha');
    expect(dialogs[1]!.querySelector('input')?.value).toBe('Beta');
    act(() => {
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )!.set!.call(firstInput, 'Edited alpha');
      firstInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(first.data.value).toBe('Edited alpha');
    expect(first.data.__touched).toContain('value');
    expect(second.data.value).toBe('Beta');
    expect(second.data.__touched).toBeUndefined();
    act(() =>
      dialogs[1]!.querySelectorAll<HTMLElement>('[role=tab]')[1]!.click(),
    );
    expect(second.data.activeTab).toBe('b');
    expect(dialogs[1]!.querySelector('input')?.value).toBe('Beta second');
    expect(first.data.activeTab).toBe('a');
    expect(dialogs[0]!.querySelector('input')).toBe(firstInput);
    expect(firstInput.value).toBe('Edited alpha');
  } finally {
    act(() => root.unmount());
    host.remove();
  }
});
