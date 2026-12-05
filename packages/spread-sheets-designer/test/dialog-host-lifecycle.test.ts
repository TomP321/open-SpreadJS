// @vitest-environment jsdom
import { StrictMode, act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Designer } from '../lib/designer.ts';
import { DialogHost } from '../lib/dialogs/DialogHost.tsx';
import type { DialogState } from '../lib/designer-api.ts';
import { englishResources } from '../lib/resources.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

describe('DialogHost lifecycle', () => {
  let host: HTMLDivElement;
  let root: Root;
  let designer: Designer;
  let entry: DialogState;

  beforeEach(() => {
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
    designer = Object.assign(Object.create(Designer.prototype), {
      resources: englishResources,
      closeDialog: vi.fn(),
      invalidate: vi.fn(),
    });
    entry = {
      name: 'draftDialog',
      nonce: 0,
      data: { value: 'First', activeTab: 'a' },
      template: {
        templateName: 'draftDialog',
        title: 'Draft',
        modal: false,
        content: [
          {
            type: 'TabControl',
            items: [
              {
                key: 'a',
                text: 'A',
                children: [{ type: 'TextEditor', bindingPath: 'value' }],
              },
              {
                key: 'b',
                text: 'B',
                children: [{ type: 'TextEditor', bindingPath: 'other' }],
              },
            ],
          },
        ],
        buttons: [
          { text: 'Action A', primaryWhenTab: 'a', click: () => false },
          {
            text: 'Action B',
            primaryWhenTab: 'b',
            visibleWhen: 'b',
            click: () => false,
          },
        ],
      },
    };
  });

  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  function render() {
    act(() =>
      root.render(
        createElement(
          StrictMode,
          null,
          createElement(DialogHost, { designer, entry }),
        ),
      ),
    );
  }

  function editor() {
    return host.querySelector<HTMLInputElement>('.gc-dialog-content input')!;
  }

  it('adopts externally replaced drafts without clobbering the controller data or moving focus on re-render', () => {
    render();
    const input = editor();
    expect(document.activeElement).toBe(input);
    const replacement = {
      value: 'Refreshed',
      activeTab: 'a',
      dialogTitle: 'Updated',
    };
    entry.data = replacement;
    render();
    expect(entry.data).toBe(replacement);
    expect(editor()).toBe(input);
    expect(input.value).toBe('Refreshed');
    expect(document.activeElement).toBe(input);
    act(() => {
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )!.set!.call(input, 'Edited');
      input.dispatchEvent(new Event('input', { bubbles: true }));
      expect(entry.data.value).toBe('Edited');
    });
    expect(entry.data.__touched).toContain('value');
  });

  it('uses the same active tab for a refreshed modeless draft, its body, and footer', () => {
    render();
    entry = { ...entry, data: { activeTab: 'b', other: 'Second' } };
    render();
    expect(editor().value).toBe('Second');
    expect(host.querySelector('[data-dialog-primary]')?.textContent).toBe(
      'Action B',
    );
    expect(entry.data.dialogTitle).toBe('Draft');
    act(() => host.querySelectorAll<HTMLElement>('[role=tab]')[0]!.click());
    expect(entry.data.activeTab).toBe('a');
    expect(host.querySelector('[data-dialog-primary]')?.textContent).toBe(
      'Action A',
    );
    expect(entry.data.__touched).toContain('activeTab');
  });

  it('keeps a single keyboard listener across StrictMode commits and removes it on detach', () => {
    render();
    render();
    act(() =>
      editor().dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      ),
    );
    expect(designer.closeDialog).toHaveBeenCalledExactlyOnceWith(
      entry.name,
      false,
    );
    act(() => root.render(null));
    act(() =>
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })),
    );
    expect(designer.closeDialog).toHaveBeenCalledTimes(1);
  });
});
