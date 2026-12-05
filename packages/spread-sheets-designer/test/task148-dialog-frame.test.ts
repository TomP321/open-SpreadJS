// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 148 — how the Designer dialogs LOOK and RESPOND (frame geometry, visual states,
 * keyboard, mouse). All expectations were measured black-box on the trial at apps/designer-compare
 * `?side=official&platform=win` with real Playwright mouse/keyboard at 1400x900/1920x1080, light
 * and dark (probe `.probe/t148/frame.spec.ts`, diff `.probe/t148/diff-*.txt`).
 * This file pins the fixes jsdom can express (rules, DOM structure, focus behaviour); the pixel
 * geometry itself is covered by that battery.
 */
import React, { act } from 'react';
import { ConfigProvider, theme } from 'antd';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import fs from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Designer } from '../lib/main.ts';
import { stubCanvas2d } from './canvas-stub.js';
import { DialogHost } from '../lib/dialogs/DialogHost.tsx';
import {
  RemoveDuplicatesBody,
  SortDialogBody,
} from '../lib/dialogs/DataDialogs.tsx';
import { GoToSpecialBody, SpecialRadio } from '../lib/dialogs/GoToDialogs.tsx';
import { CustomRadio } from '../lib/dialogs/custom-widgets.tsx';
import { FindOptions, FindOptionsToggle } from '../lib/dialogs/FindDialog.tsx';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

// jsdom has no RangeClientRect — the Format Cells text-overflow probe needs an empty list (as in task121).
if (
  !(Range.prototype as unknown as { getClientRects?: unknown }).getClientRects
) {
  (
    Range.prototype as unknown as { getClientRects: () => DOMRect[] }
  ).getClientRects = () => [];
}

const css = fs.readFileSync(resolve(process.cwd(), 'lib/styles.css'), 'utf8');
const one = css.replace(/\s+/g, ' ');
const ruleFor = (selector: string): string => {
  const escaped = selector
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    .replace(/\s+/g, '\\s+');
  // a rule may be written twice (base + a later TASK-148 override): merge all bodies.
  const all = [...one.matchAll(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`, 'g'))];
  return all.map((m) => m[1]).join(' ');
};

let host: HTMLElement;
const roots: any[] = [];
beforeEach(() => {
  host = document.createElement('div');
  document.body.append(host);
});
afterEach(() => {
  act(() => roots.splice(0).forEach((r) => r.unmount()));
  host.remove();
});

function mount(designer: any): void {
  const root = createRoot(host);
  roots.push(root);
  act(() => root.render(React.createElement(DialogHost, { designer })));
}

function fakeDesigner(template: any, data: any = {}, name = 't148Dialog'): any {
  return {
    dialog: { name, template, data },
    resources: {},
    closeDialog: vi.fn(),
    invalidate: vi.fn(),
    refreshConditionalRuleManager: vi.fn(),
  };
}

describe('dialog frame: overlay is a sibling of the dialog (trial DOM)', () => {
  it('renders a named modal with a non-dismissable mask and a working close command', () => {
    const designer = fakeDesigner({
      templateName: 't148',
      title: 'T',
      content: [{ type: 'TextEditor', bindingPath: 'v' }],
    });
    mount(designer);
    const dialog = host.querySelector<HTMLElement>('[role="dialog"]')!;
    expect(dialog).not.toBeNull();
    expect(
      document.getElementById(dialog.getAttribute('aria-labelledby')!)
        ?.textContent,
    ).toBe('T');
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(host.querySelector('.gc-designer-modal-mask')).not.toBeNull();
    act(() =>
      dialog.parentElement!.dispatchEvent(
        new MouseEvent('click', { bubbles: true, cancelable: true }),
      ),
    );
    expect(designer.closeDialog).not.toHaveBeenCalled();
    const close = dialog.querySelector<HTMLButtonElement>(
      'button[aria-label="Close"]',
    )!;
    expect(close).not.toBeNull();
    act(() => close.click());
    expect(designer.closeDialog).toHaveBeenCalledExactlyOnceWith(
      't148Dialog',
      false,
    );
  });

  it('mounts NO overlay for the modeless Find/Replace (trial: grid stays clickable while it is open)', () => {
    const designer = fakeDesigner(
      {
        templateName: 'findDialogTemplate',
        title: 'F',
        modal: false,
        content: [{ type: 'TextEditor', bindingPath: 'v' }],
      },
      { activeTab: 'find' },
      'findDialogTemplate',
    );
    mount(designer);
    const dialog = host.querySelector<HTMLElement>(
      '[role="dialog"][aria-label="F"]',
    )!;
    expect(dialog).not.toBeNull();
    expect(dialog.getAttribute('aria-modal')).not.toBe('true');
    expect(dialog.dataset.template).toBe('findDialogTemplate');
    expect(dialog.dataset.activeTab).toBe('find');
    expect(
      host.querySelector(
        '.gc-designer-dialog-overlay, .gc-designer-modal-mask, .ant-modal-mask',
      ),
    ).toBeNull();
    const input = dialog.querySelector('input')!;
    expect(document.activeElement).toBe(input);
    const outsideButton = document.createElement('button');
    const outsideClick = vi.fn();
    outsideButton.addEventListener('click', outsideClick);
    host.append(outsideButton);
    act(() => {
      outsideButton.focus();
      outsideButton.click();
    });
    expect(document.activeElement).toBe(outsideButton);
    expect(outsideClick).toHaveBeenCalledOnce();
    act(() =>
      outsideButton.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      ),
    );
    act(() =>
      outsideButton.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
      ),
    );
    expect(designer.closeDialog).not.toHaveBeenCalled();
    act(() => {
      input.focus();
      input.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
      );
    });
    expect(designer.closeDialog).toHaveBeenCalledExactlyOnceWith(
      'findDialogTemplate',
      true,
    );
    designer.closeDialog.mockClear();
    act(() =>
      input.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      ),
    );
    expect(designer.closeDialog).toHaveBeenCalledExactlyOnceWith(
      'findDialogTemplate',
      false,
    );
    designer.closeDialog.mockClear();
    const header = dialog.querySelector<HTMLElement>('.gc-dialog-drag-handle')!;
    act(() => {
      header.dispatchEvent(
        new MouseEvent('pointerdown', {
          bubbles: true,
          button: 0,
          clientX: 100,
          clientY: 100,
        }),
      );
      header.dispatchEvent(
        new MouseEvent('pointermove', {
          bubbles: true,
          button: 0,
          clientX: 160,
          clientY: 140,
        }),
      );
      header.dispatchEvent(
        new MouseEvent('pointerup', { bubbles: true, button: 0 }),
      );
    });
    expect([dialog.style.left, dialog.style.top]).toEqual(['60px', '40px']);
    const close = dialog.querySelector<HTMLButtonElement>(
      'button[aria-label="Close"]',
    )!;
    expect(close).not.toBeNull();
    act(() => close.click());
    expect(designer.closeDialog).toHaveBeenCalledExactlyOnceWith(
      'findDialogTemplate',
      false,
    );
  });

  it('the real Find template is modeless', () => {
    const src = fs.readFileSync(
      resolve(process.cwd(), 'lib/dialogs/templates.ts'),
      'utf8',
    );
    expect(src).toMatch(
      /const findTemplate: IDialogTemplate = \{[\s\S]{0,600}?modal: false/,
    );
  });

  it('sheet-chrome dialog (Paste Special) is named, modal and exposes its distinct actions', () => {
    const link = vi.fn(() => false);
    const designer = fakeDesigner(
      {
        templateName: 'pasteSpecialDialogTemplate',
        title: 'Paste Special',
        chrome: 'sheet',
        content: [{ type: 'TextEditor', bindingPath: 'value' }],
        buttons: [
          { text: 'Paste Link', closeAfterClick: false, click: link },
          { text: 'OK', buttonType: 'Ok' },
          { text: 'Cancel', buttonType: 'Cancel' },
        ],
      },
      {},
      'pasteSpecialDialogTemplate',
    );
    mount(designer);
    const dialog = host.querySelector<HTMLElement>('[role="dialog"]')!;
    expect(dialog).not.toBeNull();
    expect(
      document.getElementById(dialog.getAttribute('aria-labelledby')!)
        ?.textContent,
    ).toBe('Paste Special');
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.dataset.template).toBe('pasteSpecialDialogTemplate');
    const maskSurface = dialog.parentElement!;
    act(() =>
      maskSurface.dispatchEvent(
        new MouseEvent('click', { bubbles: true, cancelable: true }),
      ),
    );
    expect(designer.closeDialog).not.toHaveBeenCalled();
    const input = dialog.querySelector('input')!;
    expect(document.activeElement).toBe(input);
    const getButton = (label: string) =>
      dialog.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!;
    for (const label of ['Close', 'Paste Link', 'OK', 'Cancel']) {
      expect(getButton(label)).not.toBeNull();
      expect(getButton(label).tabIndex).toBe(-1);
    }
    act(() => getButton('Paste Link').click());
    expect(link).toHaveBeenCalledOnce();
    expect(designer.closeDialog).not.toHaveBeenCalled();
    act(() => getButton('OK').click());
    expect(designer.closeDialog).toHaveBeenLastCalledWith(
      'pasteSpecialDialogTemplate',
      true,
    );
    act(() => getButton('Cancel').click());
    expect(designer.closeDialog).toHaveBeenLastCalledWith(
      'pasteSpecialDialogTemplate',
      false,
    );
    act(() => getButton('Close').click());
    expect(designer.closeDialog).toHaveBeenLastCalledWith(
      'pasteSpecialDialogTemplate',
      false,
    );
    designer.closeDialog.mockClear();
    act(() =>
      input.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
      ),
    );
    expect(designer.closeDialog).toHaveBeenCalledExactlyOnceWith(
      'pasteSpecialDialogTemplate',
      true,
    );
    designer.closeDialog.mockClear();
    act(() =>
      input.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      ),
    );
    expect(designer.closeDialog).toHaveBeenCalledExactlyOnceWith(
      'pasteSpecialDialogTemplate',
      false,
    );
  });
});

describe('dialog frame: title, close, content and tabs', () => {
  it('exposes the dialog title as its accessible name', () => {
    mount(fakeDesigner({ title: 'Named dialog', content: [] }));
    const dialog = host.querySelector('[role="dialog"]')!;
    expect(
      document.getElementById(dialog.getAttribute('aria-labelledby')!)
        ?.textContent,
    ).toBe('Named dialog');
  });
  it('switches a named tab and its bound panel content', () => {
    const designer = fakeDesigner(
      {
        title: 'Tabs',
        content: [
          {
            type: 'TabControl',
            items: [
              {
                key: 'first',
                text: 'First',
                children: [
                  {
                    type: 'TextEditor',
                    bindingPath: 'first',
                    placeholder: 'First value',
                  },
                ],
              },
              {
                key: 'second',
                text: 'Second',
                children: [
                  {
                    type: 'TextEditor',
                    bindingPath: 'second',
                    placeholder: 'Second value',
                  },
                ],
              },
            ],
          },
        ],
      },
      { activeTab: 'first', first: 'one', second: 'two' },
    );
    mount(designer);
    expect(
      host.querySelector<HTMLInputElement>(
        '[role="tabpanel"] input[aria-label="First value"]',
      )?.value,
    ).toBe('one');
    const second = Array.from(
      host.querySelectorAll<HTMLElement>('[role="tab"]'),
    ).find((tab) => tab.textContent === 'Second')!;
    act(() => second.click());
    expect(designer.dialog.data.activeTab).toBe('second');
    expect(
      host.querySelector<HTMLInputElement>(
        '[role="tabpanel"] input[aria-label="Second value"]',
      )?.value,
    ).toBe('two');
  });
  it('exposes an enabled close button and cancels the dialog', () => {
    const designer = fakeDesigner({ title: 'Close', content: [] });
    mount(designer);
    const close = host.querySelector<HTMLButtonElement>(
      'button[aria-label="Close"]',
    )!;
    expect(close.disabled).toBe(false);
    act(() => close.click());
    expect(designer.closeDialog).toHaveBeenCalledExactlyOnceWith(
      't148Dialog',
      false,
    );
  });
  it('closes through its named action in a dark ConfigProvider', () => {
    const designer = fakeDesigner({ title: 'Dark', content: [] });
    const root = createRoot(host);
    roots.push(root);
    act(() =>
      root.render(
        React.createElement(
          ConfigProvider,
          { theme: { algorithm: theme.darkAlgorithm } },
          React.createElement(DialogHost, { designer }),
        ),
      ),
    );
    const close = host.querySelector<HTMLButtonElement>(
      'button[aria-label="Close"]',
    )!;
    act(() => close.click());
    expect(designer.closeDialog).toHaveBeenCalledExactlyOnceWith(
      't148Dialog',
      false,
    );
  });
  it('footer buttons honour named actions and distinguish visual from actual disabling', () => {
    const back = vi.fn(() => false);
    const next = vi.fn(() => false);
    const designer = fakeDesigner({
      title: 'Wizard',
      content: [],
      buttons: [
        { text: 'Back', styledDisabledWhen: () => true, click: back },
        { text: 'Next', disabledWhen: () => true, click: next },
        { text: 'Finish', buttonType: 'Ok', primaryWhen: () => true },
      ],
    });
    mount(designer);
    const backButton = host.querySelector<HTMLButtonElement>(
      'button[aria-label="Back"]',
    )!;
    const nextButton = host.querySelector<HTMLButtonElement>(
      'button[aria-label="Next"]',
    )!;
    const finishButton = host.querySelector<HTMLButtonElement>(
      'button[aria-label="Finish"]',
    )!;
    expect(backButton.disabled).toBe(false);
    expect(nextButton.disabled).toBe(true);
    act(() => backButton.click());
    expect(back).toHaveBeenCalledTimes(1);
    act(() => nextButton.click());
    expect(next).not.toHaveBeenCalled();
    expect(designer.closeDialog).not.toHaveBeenCalled();
    act(() => finishButton.click());
    expect(designer.closeDialog).toHaveBeenCalledExactlyOnceWith(
      't148Dialog',
      true,
    );
  });
});

describe('range picker and checkbox behaviour', () => {
  it('the range picker captures the selection', () => {
    const designer = fakeDesigner(
      {
        title: 'Range',
        content: [
          { type: 'TextEditor', bindingPath: 'range', placeholder: 'Range' },
          {
            type: 'RangePickButton',
            bindingPath: 'range',
            placeholder: 'Pick range',
          },
        ],
      },
      { range: 'A1' },
    );
    const getSelections = vi.fn(() => [
      { row: 1, col: 25, rowCount: 4, colCount: 2 },
    ]);
    designer.getWorkbook = () => ({
      getActiveSheet: () => ({ getSelections }),
    });
    mount(designer);
    const picker = host.querySelector<HTMLButtonElement>(
      'button[aria-label="Pick range"]',
    )!;
    expect(picker).not.toBeNull();
    expect(picker.tabIndex).toBe(0);
    const field = host.querySelector<HTMLInputElement>(
      'input[aria-label="Range"]',
    )!;
    expect(field.value).toBe('A1');
    expect(document.activeElement).toBe(field);
    act(() => picker.click());
    expect(getSelections).toHaveBeenCalledOnce();
    expect(field.value).toBe('Z2:AA5');
    expect(designer.dialog.data.range).toBe('Z2:AA5');
    expect(designer.closeDialog).not.toHaveBeenCalled();
    act(() => {
      picker.focus();
      picker.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Enter',
          bubbles: true,
          cancelable: true,
        }),
      );
    });
    expect(designer.closeDialog).toHaveBeenCalledExactlyOnceWith(
      't148Dialog',
      true,
    );
    expect(getSelections).toHaveBeenCalledOnce();
  });
  it('disabled checkbox filters retain accessible names', () => {
    // Go To Special now uses native Ant Design checkboxes; disabled filters keep their accessible names.
    const designer = fakeDesigner(
      { title: 'Go To Special', content: [{ type: 'GoToSpecialEditor' }] },
      { option: 'notes' },
    );
    mount(designer);
    const filters = Array.from(
      host.querySelectorAll<HTMLInputElement>('input[type="checkbox"]'),
    );
    expect(filters.map((filter) => filter.getAttribute('aria-label'))).toEqual([
      'Numbers',
      'Text',
      'Logicals',
      'Errors',
    ]);
    expect(filters.every((filter) => filter.disabled)).toBe(true);
  });
});

describe('dialog toolbar buttons: named actions and focus on open', () => {
  it('Sort Add Level action adds a level to the binding', () => {
    const sheet = {
      getValue: (r: number, c: number) =>
        r === 0 ? ['Region', 'Q1', 'Total'][c] : r,
    };
    const designer = {
      gc: {},
      getWorkbook: () => ({ getActiveSheet: () => sheet }),
      spreadsheet: null,
      invalidate: () => undefined,
      resources: {},
    };
    const data = {
      levels: [{ column: 2, sortOn: 'Values', order: 'A to Z' }],
      selected: 0,
      hasHeaders: true,
      region: { row: 0, col: 0, rowCount: 4, colCount: 3 },
    };
    const update = vi.fn();
    const root = createRoot(host);
    roots.push(root);
    // Minimal workbook double, as in the adjacent Sort toolbar test.
    act(() =>
      root.render(
        React.createElement(SortDialogBody, {
          designer: designer as never,
          data,
          update,
        }),
      ),
    );
    const add = Array.from(
      host.querySelectorAll<HTMLButtonElement>('button'),
    ).find(
      (button) =>
        button.getAttribute('aria-label') === 'Add Level' ||
        button.textContent === 'Add Level',
    )!;
    act(() => add.click());
    expect(update).toHaveBeenCalledWith(
      'levels',
      expect.arrayContaining([data.levels[0], expect.any(Object)]),
    );
  });
  it('Sort toolbar buttons have accessible names and are never Tab stops', () => {
    const sheet = {
      getValue: (r: number, c: number) =>
        r === 0 ? ['Region', 'Q1', 'Total'][c] : r,
    };
    const designer: any = {
      gc: {},
      getWorkbook: () => ({ getActiveSheet: () => sheet }),
      spreadsheet: null,
      invalidate: () => undefined,
      resources: {},
    };
    const data = {
      levels: [{ column: 2, sortOn: 'Values', order: 'A to Z' }],
      selected: 0,
      hasHeaders: true,
      region: { row: 0, col: 0, rowCount: 4, colCount: 3 },
    };
    const root = createRoot(host);
    roots.push(root);
    act(() =>
      root.render(
        React.createElement(SortDialogBody, {
          designer,
          data,
          update: () => undefined,
        }),
      ),
    );
    const buttons = Array.from(
      host.querySelectorAll<HTMLButtonElement>(
        '.gc-custom-sort-toolbar button',
      ),
    );
    expect(
      buttons.map(
        (button) => button.getAttribute('aria-label') ?? button.textContent,
      ),
    ).toEqual([
      'Add Level',
      'Delete Level',
      'Copy Level',
      'Move Up',
      'Move Down',
      'Options...',
    ]);
    expect(buttons.every((button) => button.tabIndex === -1)).toBe(true);
  });
  it('opening the Sort dialog focuses "Add Level" (trial firstActive), not the header check box', () => {
    const data = {
      levels: [{ column: 2, sortOn: 'Values', order: 'A to Z' }],
      selected: 0,
      hasHeaders: true,
      region: { row: 0, col: 0, rowCount: 4, colCount: 3 },
    };
    const designer = fakeDesigner(
      {
        templateName: 'customSortDialogTemplate',
        title: 'S',
        content: [{ type: 'CustomSortBody' }],
      },
      data,
    );
    const sheet = {
      getValue: (r: number, c: number) =>
        r === 0 ? ['Region', 'Q1', 'Total'][c] : r,
    };
    (designer as any).getWorkbook = () => ({ getActiveSheet: () => sheet });
    (designer as any).gc = {};
    mount(designer);
    const active = document.activeElement as HTMLElement;
    expect(active.tagName).toBe('BUTTON');
    expect(active.textContent).toContain('Add Level');
  });
  it('Sort combos expose the three named fields in column order', () => {
    const sheet = {
      getValue: (r: number, c: number) =>
        r === 0 ? ['Region', 'Q1', 'Total'][c] : r,
    };
    const designer: any = {
      gc: {},
      getWorkbook: () => ({ getActiveSheet: () => sheet }),
      resources: {},
    };
    const data = {
      levels: [{ column: 2, sortOn: 'Values', order: 'A to Z' }],
      selected: 0,
      hasHeaders: true,
      region: { row: 0, col: 0, rowCount: 4, colCount: 3 },
    };
    const root = createRoot(host);
    roots.push(root);
    act(() =>
      root.render(
        React.createElement(SortDialogBody, {
          designer,
          data,
          update: () => undefined,
        }),
      ),
    );
    expect(
      Array.from(host.querySelectorAll('[role=combobox]'), (field) =>
        field.getAttribute('aria-label'),
      ),
    ).toEqual(['Sort by', 'SortOn', 'SortOrder']);
  });
});

describe('keyboard: trial focus model', () => {
  it('ArrowDown on a Format Cells category row moves the selection and BLURS (the trial re-renders; focus lands on BODY)', async () => {
    const { FormatDialogContent } =
      await import('../lib/dialogs/FormatDialog.tsx');
    const designer: any = {
      resources: {},
      getWorkbook: () => null,
      spreadsheet: null,
      invalidate: () => undefined,
    };
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    let data: any = { category: 'General' };
    const rerender = (): void =>
      act(() =>
        root.render(
          React.createElement(FormatDialogContent, {
            designer,
            data,
            update: (path: string, value: unknown) => {
              data = { ...data, [path]: value };
              rerender();
            },
          } as any),
        ),
      );
    rerender();
    const items = [
      ...container.querySelectorAll('.gc-num-cat-item'),
    ] as HTMLElement[];
    expect(items.length).toBeGreaterThan(1);
    act(() => items[0]!.focus());
    expect(document.activeElement).toBe(items[0]);
    act(() => {
      items[0]!.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'ArrowDown',
          bubbles: true,
          cancelable: true,
        }),
      );
    });
    // the trial (measured afterArrow): the selection moved to Number AND document.activeElement is BODY;
    // Enter/Escape must then NOT touch the dialog (its key handling is dialog-scoped).
    expect(items[1]!.getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(document.body);
    act(() => root.unmount());
    container.remove();
  });
  it('Escape with focus outside the dialog does not close it (trial behaviour, both dialog kinds)', () => {
    const designer = fakeDesigner({
      templateName: 'findDialogTemplate',
      title: 'F',
      modal: false,
      content: [{ type: 'TextEditor', bindingPath: 'v' }],
    });
    mount(designer);
    act(() => {
      document.body.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Escape',
          bubbles: true,
          cancelable: true,
        }),
      );
    });
    expect(designer.closeDialog).not.toHaveBeenCalled();
  });
});

describe('widget parity', () => {
  it('the Find Option toggle is named "Option" (trial aria-label); the arrows stay in the text', () => {
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    const update = vi.fn();
    const render = (data: Record<string, unknown>) =>
      act(() =>
        root.render(
          React.createElement(
            React.Fragment,
            null,
            React.createElement(FindOptionsToggle, { data, update }),
            React.createElement(FindOptions, { data, update }),
          ),
        ),
      );
    render({});
    const btn = container.querySelector<HTMLButtonElement>(
      'button[aria-label="Option"]',
    )!;
    expect(btn.getAttribute('aria-label')).toBe('Option');
    expect(btn.textContent).toBe('Option >>');
    expect(container.querySelector('input[type="checkbox"]')).toBeNull();
    act(() => btn.click());
    expect(update).toHaveBeenLastCalledWith('optionsOpen', true);
    render({ optionsOpen: true, matchCase: true });
    expect(btn.textContent).toBe('Option <<');
    const flags = [
      ['Match case', 'matchCase', true],
      ['Match exactly', 'matchExactly', false],
      ['Use wildcards', 'useWildcards', false],
      ['Ignore Hidden', 'ignoreHidden', false],
    ] as const;
    for (const [label, path, checked] of flags) {
      const checkbox = container.querySelector<HTMLInputElement>(
        `input[type="checkbox"][aria-label="${label}"]`,
      )!;
      expect(checkbox.checked).toBe(checked);
      expect(checkbox.tabIndex).toBe(0);
      act(() => checkbox.focus());
      expect(document.activeElement).toBe(checkbox);
      act(() => checkbox.click());
      expect(update).toHaveBeenLastCalledWith(path, !checked);
    }
    act(() => btn.click());
    expect(update).toHaveBeenLastCalledWith('optionsOpen', false);
    render({ optionsOpen: false });
    expect(container.querySelector('input[type="checkbox"]')).toBeNull();
    act(() => root.unmount());
    container.remove();
  });
  it('Remove Duplicates rows: the trial role=checkbox boxes with the column names as aria-labels', () => {
    const sheet = {
      getValue: (r: number, c: number) =>
        r === 0 ? ['Region', 'Q1', 'Total'][c] : r,
    };
    const designer: any = {
      gc: {},
      getWorkbook: () => ({ getActiveSheet: () => sheet }),
      spreadsheet: null,
      invalidate: () => undefined,
      resources: {},
    };
    const data = {
      hasHeaders: false,
      checked: [true, true, true],
      region: { row: 0, col: 0, rowCount: 4, colCount: 3 },
    };
    const root = createRoot(host);
    roots.push(root);
    act(() =>
      root.render(
        React.createElement(RemoveDuplicatesBody, {
          designer,
          data,
          update: () => undefined,
        }),
      ),
    );
    const checkboxes = Array.from(
      host.querySelectorAll<HTMLInputElement>('input[type="checkbox"]'),
    );
    expect(
      checkboxes.map((checkbox) => checkbox.getAttribute('aria-label')),
    ).toEqual(['My data has headers', 'ColumnA', 'ColumnB', 'ColumnC']);
    expect(checkboxes.every((checkbox) => checkbox.tabIndex === 0)).toBe(true);
    expect(checkboxes.map((checkbox) => checkbox.checked)).toEqual([
      false,
      true,
      true,
      true,
    ]);
  });
  it('New Name: token-based label column, bound Refer-to and multiline Comment editors', () => {
    expect(
      ruleFor(
        '.gc-dialog-template-body[data-template="newNameTemplate"] .gc-template-row > .gc-dialog-label',
      ),
    ).toContain('flex: 0 1 calc(var(--sjs-dialog-control-height) * 3)');
    const designer = fakeDesigner(
      {
        title: 'Name',
        content: [
          {
            type: 'RangePickerEditor',
            bindingPath: 'refersTo',
            placeholder: 'Refer to:',
            className: 'gc-name-refers',
          },
          {
            type: 'TextArea',
            bindingPath: 'comment',
            placeholder: 'Comment:',
            className: 'gc-name-comment',
          },
        ],
      },
      { refersTo: '=A1', comment: 'Original comment' },
    );
    const getSelections = vi.fn(() => [
      { row: 1, col: 1, rowCount: 4, colCount: 2 },
    ]);
    designer.getWorkbook = () => ({
      getActiveSheet: () => ({ getSelections }),
    });
    mount(designer);
    const field = host.querySelector<HTMLInputElement>(
      'input[aria-label="Refer to:"]',
    )!;
    expect(field.value).toBe('=A1');
    expect(document.activeElement).toBe(field);
    const picker = host.querySelector<HTMLButtonElement>(
      'button[aria-label="Refer to:"]',
    )!;
    expect(picker.tabIndex).toBe(-1);
    const setValue = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )!.set!;
    act(() => {
      setValue.call(field, '=D5');
      field.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(designer.dialog.data.refersTo).toBe('=D5');
    act(() => picker.click());
    // Preserve the existing RangePickerEditor reference conversion (end row is zero-based).
    expect(field.value).toBe('B2:C4');
    expect(designer.dialog.data.refersTo).toBe('B2:C4');
    expect(designer.closeDialog).not.toHaveBeenCalled();
    const comment = host.querySelector<HTMLTextAreaElement>(
      'textarea[aria-label="Comment:"]',
    )!;
    expect(comment.value).toBe('Original comment');
    expect(comment.tabIndex).toBe(0);
    const setComment = Object.getOwnPropertyDescriptor(
      HTMLTextAreaElement.prototype,
      'value',
    )!.set!;
    act(() => {
      comment.focus();
      setComment.call(comment, 'First line\nSecond line');
      comment.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(document.activeElement).toBe(comment);
    expect(comment.value).toBe('First line\nSecond line');
    expect(designer.dialog.data.comment).toBe('First line\nSecond line');
    act(() =>
      comment.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Enter',
          bubbles: true,
          cancelable: true,
        }),
      ),
    );
    expect(designer.closeDialog).not.toHaveBeenCalled();
    act(() =>
      comment.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Escape',
          bubbles: true,
          cancelable: true,
        }),
      ),
    );
    expect(designer.closeDialog).toHaveBeenCalledExactlyOnceWith(
      't148Dialog',
      false,
    );
  });
});

describe("TASK 148 round 3: widgets are the trial's DOM (native radios, role boxes, hidden footer buttons)", () => {
  it('CustomRadio renders a named native radio with a Tab stop', () => {
    const html = renderToStaticMarkup(
      React.createElement(CustomRadio, {
        label: 'Entire row',
        checked: false,
        onChange: () => undefined,
      }),
    );
    const fragment = document.createElement('div');
    fragment.innerHTML = html;
    const radio = fragment.querySelector<HTMLInputElement>(
      'input[type=radio][aria-label="Entire row"]',
    )!;
    expect(radio).not.toBeNull();
    expect(radio.tabIndex).toBe(0);
    expect(radio.closest('label')?.textContent).toBe('Entire row');
  });
  it('Go To Special radios keep the native radio role, accessible name and Tab stop', () => {
    const onClick = vi.fn();
    const root = createRoot(host);
    roots.push(root);
    act(() =>
      root.render(
        React.createElement(SpecialRadio, {
          label: 'Notes',
          checked: false,
          onClick,
        }),
      ),
    );
    const radio = host.querySelector<HTMLInputElement>(
      'input[type="radio"][aria-label="Notes"]',
    )!;
    expect(radio).not.toBeNull();
    expect(radio.tabIndex).toBe(0);
    expect(radio.checked).toBe(false);
    act(() => radio.click());
    expect(onClick).toHaveBeenCalledExactlyOnceWith();
  });
  it('disabled filters do not change their binding when clicked', () => {
    const designer = fakeDesigner(
      { title: 'Go To Special', content: [{ type: 'GoToSpecialEditor' }] },
      { option: 'notes' },
    );
    mount(designer);
    const input = host.querySelector<HTMLInputElement>(
      'input[aria-label="Numbers"]',
    )!;
    expect(input.disabled).toBe(true);
    const before = { ...designer.dialog.data };
    act(() => input.click());
    expect(designer.dialog.data).toEqual(before);
  });
  it('the Find tab footer keeps the Replace buttons mounted-but-hidden (trial DOM: 5 buttons, first two 0x0)', () => {
    const template = {
      templateName: 'findDialogTemplate',
      title: 'F',
      modal: false,
      content: [{ type: 'TextEditor', bindingPath: 'what' }],
      buttons: [
        { text: 'Replace All', visibleWhen: 'replace' },
        { text: 'Replace', visibleWhen: 'replace' },
        { text: 'Find All' },
        { text: 'Find Next', primaryWhenTab: ['find', 'replace'] },
        { text: 'Close', buttonType: 'Cancel' },
      ],
    };
    mount(fakeDesigner(template, { activeTab: 'find' }, 'findDialogTemplate'));
    const buttons = [
      ...host.querySelectorAll<HTMLButtonElement>(
        '[role="dialog"] [data-dialog-footer] button[aria-label]',
      ),
    ];
    expect(buttons.map((b) => b.textContent!.trim())).toEqual([
      'Replace All',
      'Replace',
      'Find All',
      'Find Next',
      'Close',
    ]);
    expect(buttons[0]!.style.display).toBe('none');
    expect(buttons[1]!.style.display).toBe('none');
    expect(buttons[2]!.style.display).toBe('');
    expect(buttons[0]!.getAttribute('aria-hidden')).toBe('true');
  });
  it('Name Manager toolbar buttons have accessible names, disabled state and initial focus', () => {
    const designer = fakeDesigner(
      {
        templateName: 'nameManagerDialogTemplate',
        title: 'N',
        content: [{ type: 'NameManager' }],
      },
      { names: [] },
      'nameManagerDialogTemplate',
    );
    designer.gc = {};
    designer.getWorkbook = () => ({
      getDefinedNameInfo: () => undefined,
      getActiveSheet: () => ({ name: 'Sheet1' }),
    });
    designer.showNewName = vi.fn();
    designer.confirmDeleteName = vi.fn();
    mount(designer);
    const newBtn = host.querySelector<HTMLButtonElement>(
      'button[aria-label="New..."]',
    )!;
    expect(newBtn.getAttribute('aria-label')).toBe('New...');
    expect(newBtn.tabIndex).toBe(0);
    expect(
      host
        .querySelector<HTMLButtonElement>('button[aria-label="Edit..."]')!
        .getAttribute('aria-disabled'),
    ).toBe('true');
    expect(
      host.querySelector<HTMLButtonElement>('button[aria-label="Edit..."]')!
        .disabled,
    ).toBe(true);
    // the trial focuses "New..." on open
    expect(document.activeElement).toBe(newBtn);
  });
  it('Create Table and New Name range controls keep accessible names and distinct tab stops; remaining CSS pins', () => {
    const designer = fakeDesigner(
      {
        title: 'Create Table',
        content: [
          {
            type: 'ColumnSet',
            className: 'gc-create-table-range-row',
            children: [
              {
                type: 'TextEditor',
                bindingPath: 'range',
                placeholder: 'Create Table',
                className: 'gc-insert-table-range gc-create-table-range',
              },
              {
                type: 'RangePickButton',
                bindingPath: 'range',
                placeholder: 'Create Table',
              },
            ],
          },
          {
            type: 'RangePickerEditor',
            bindingPath: 'refersTo',
            placeholder: 'Refer to:',
          },
        ],
      },
      { range: 'A1:B2', refersTo: '=A1' },
    );
    mount(designer);
    expect(
      host.querySelector<HTMLInputElement>('input[aria-label="Create Table"]')!
        .value,
    ).toBe('A1:B2');
    expect(
      host.querySelector<HTMLButtonElement>(
        'button[aria-label="Create Table"]',
      )!.tabIndex,
    ).toBe(0);
    expect(
      host.querySelector<HTMLInputElement>('input[aria-label="Refer to:"]')!
        .value,
    ).toBe('=A1');
    expect(
      host.querySelector<HTMLButtonElement>('button[aria-label="Refer to:"]')!
        .tabIndex,
    ).toBe(-1);
    act(() => roots.splice(0).forEach((root) => root.unmount()));
    const special = fakeDesigner(
      { title: 'Go To Special', content: [{ type: 'GoToSpecialEditor' }] },
      { option: 'constants' },
    );
    mount(special);
    const filters = Array.from(
      host.querySelectorAll<HTMLInputElement>('input[type="checkbox"]'),
    );
    expect(filters.map((filter) => filter.getAttribute('aria-label'))).toEqual([
      'Numbers',
      'Text',
      'Logicals',
      'Errors',
    ]);
    expect(
      filters.every(
        (filter) =>
          !filter.disabled &&
          filter.tabIndex === -1 &&
          filter.closest('[tabindex="0"]') !== null,
      ),
    ).toBe(true);
    expect(
      ruleFor(
        '.gc-dialog-template-body:is([data-template="newNameTemplate"], [data-template="dataValidationDialogTemplate"], [data-template="formulaSparklineDialogTemplate"], [data-template$="CellTypeDialogTemplate"]) > .gc-dialog-content',
      ),
    ).toContain('padding: var(--sjs-dialog-padding) !important');
  });
  it('the Create Table range input and picker carry the dialog title as accessible name (trial)', () => {
    const src = fs.readFileSync(
      resolve(process.cwd(), 'lib/dialogs/extra-templates.ts'),
      'utf8',
    );
    expect(src).toMatch(
      /type: 'TextEditor', bindingPath: 'range', placeholder: sr\('createTable'\)/,
    );
    expect(src).toMatch(
      /type: 'RangePickButton', target: 'range', placeholder: sr\('createTable'\)/,
    );
  });
});

describe('TASK 148 round 5: dialog stacking, Go To Special y-pitch, hidden filter editor, option names', () => {
  const mountedDesigners: any[] = [];
  afterEach(() => {
    while (mountedDesigners.length) {
      try {
        mountedDesigners.pop()!.destroy?.();
      } catch {
        /* stubbed jsdom */
      }
    }
  });
  const realDesigner = (): any => {
    stubCanvas2d();
    (globalThis as any).ResizeObserver ??= class {
      observe(): void {}
      unobserve(): void {}
      disconnect(): void {}
    };
    const host = document.createElement('div');
    document.body.appendChild(host);
    const d = new Designer(host) as any;
    mountedDesigners.push(d);
    return d;
  };

  it('opening a dialog while one is open STACKS it (trial: 2 .gc-designer-dialog + 2 overlays; Esc closes only the top)', () => {
    const d = realDesigner();
    d.showDialog('rowHeightDialogTemplate', { value: 20 }, () => undefined);
    const first = d.dialog;
    d.showDialog('columnWidthDialogTemplate', { value: 30 }, () => undefined);
    const stack = d.stackedDialogs;
    expect(stack.length).toBe(2); // bottom-first: the open rowHeight parks below the new columnWidth
    expect(stack[0]).toBe(first);
    expect(stack[1]).toBe(d.dialog);
    expect(stack[1].name).toBe('columnWidthDialogTemplate');
    // Escape on the top leaves the bottom one (the battery escClosed=false measurement)
    d.closeDialog('columnWidthDialogTemplate', false);
    expect(d.stackedDialogs.length).toBe(1);
    expect(d.stackedDialogs[0]!.name).toBe('rowHeightDialogTemplate');
    // and the parked bottom keeps its state object (no remount)
    expect(d.stackedDialogs[0]!.data.value).toBe(20);
  });

  it('the SAME template re-executed while open stacks a second instance (trial: formatCells twice → 2 dialogs)', () => {
    const d = realDesigner();
    d.showDialog('formatDialogTemplate', {}, () => undefined);
    const first = d.dialog;
    d.showDialog('formatDialogTemplate', {}, () => undefined);
    expect(d.stackedDialogs.length).toBe(2);
    expect(d.stackedDialogs[0]).toBe(first);
    expect(d.dialog).not.toBe(first); // fresh instance on top, the old one stays below
  });

  it('the modeless Find re-showed while open is raised in place (trial: `find` twice → ONE dialog)', () => {
    const d = realDesigner();
    d.openFind('find');
    const first = d.dialog;
    d.openFind('replace');
    expect(d.stackedDialogs.length).toBe(1);
    expect(d.dialog!.name).toBe('findDialogTemplate');
    // the raised dialog keeps its identity (same nonce → the mounted DialogHost is NOT remounted…
    expect(d.dialog!.nonce).toBe(first!.nonce);
    // …but carries the NEW data (mode replace) so the body switches tabs
    expect(d.dialog!.data.activeTab).toBe('replace');
  });

  it('a dialog parked below closes by its own name without touching the top (bottom close button)', () => {
    const d = realDesigner();
    d.showDialog('rowHeightDialogTemplate', {}, () => undefined);
    d.showDialog('columnWidthDialogTemplate', {}, () => undefined);
    d.closeDialog('rowHeightDialogTemplate', false);
    expect(d.stackedDialogs.map((s: any) => s.name)).toEqual([
      'columnWidthDialogTemplate',
    ]);
    expect(d.dialog!.name).toBe('columnWidthDialogTemplate');
  });

  it('Go To Special level groups keep their named choices in a wrapping named group', () => {
    const root = createRoot(host);
    roots.push(root);
    act(() =>
      root.render(
        React.createElement(GoToSpecialBody, {
          designer: Object.create(Designer.prototype),
          data: { option: 'dependents' },
          update: vi.fn(),
        }),
      ),
    );
    const groups = Array.from(host.querySelectorAll('[role="radiogroup"]'));
    const levels = Array.from(
      groups[3]!.querySelectorAll<HTMLInputElement>('input[type="radio"]'),
    );
    expect(levels.map((radio) => radio.getAttribute('aria-label'))).toEqual([
      'Direct only',
      'All levels',
    ]);
    expect(levels.map((radio) => radio.checked)).toEqual([true, false]);
    expect(
      levels.every((radio) => !radio.disabled && radio.tabIndex === 0),
    ).toBe(true);
    expect(host.querySelector('fieldset legend')?.textContent).toBe('Select');
    expect(
      host.querySelectorAll('.gc-goto-columns [role="radiogroup"]'),
    ).toHaveLength(6);
  });

  it('the Name Manager filter exposes a named combo and seven visible options', () => {
    const designer = fakeDesigner(
      { title: 'N', content: [{ type: 'NameManager' }] },
      { names: [] },
      'nameManagerDialogTemplate',
    );
    mount(designer);
    const combo = host.querySelector<HTMLElement>(
      '[role=combobox][aria-label="Filter with:"]',
    )!;
    expect(combo.textContent).toBe('Filter');
    act(() => combo.click());
    const popup = document.getElementById(
      combo.getAttribute('aria-controls')!,
    )!;
    expect(popup.getAttribute('role')).toBe('listbox');
    expect(popup.getAttribute('aria-label')).toBe('Filter with:');
    expect(
      [...popup.querySelectorAll('[role=option]')].map(
        (option) => option.textContent,
      ),
    ).toEqual([
      'Clear Filter',
      'Name Scoped to Workbook',
      'Name Scoped to Worksheet',
      'Name With Errors',
      'Name Without Errors',
      'Defined Names',
      'Table Names',
    ]);
  });

  it('Format Cells category options carry the visible caption as aria-label (trial firstActive aria "General")', async () => {
    const { FormatDialogContent } =
      await import('../lib/dialogs/FormatDialog.tsx');
    const designer: any = {
      resources: {},
      getWorkbook: () => null,
      spreadsheet: null,
      invalidate: () => undefined,
    };
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    act(() =>
      root.render(
        React.createElement(FormatDialogContent, {
          designer,
          data: { category: 'General' },
          update: () => undefined,
        } as any),
      ),
    );
    const first = container.querySelector('.gc-num-cat-item') as HTMLElement;
    expect(first.getAttribute('role')).toBe('option');
    expect(first.getAttribute('aria-label')).toBe('General');
    const number = container.querySelectorAll(
      '.gc-num-cat-item',
    )[1] as HTMLElement;
    expect(number.getAttribute('aria-label')).toBe(number.textContent);
    act(() => root.unmount());
    container.remove();
  });
});

describe('TASK 148 round 5: header drag moves the dialog with a 10px viewport clamp (trial)', () => {
  const pointer = (
    el: HTMLElement,
    type: string,
    x: number,
    y: number,
  ): void => {
    el.dispatchEvent(
      new MouseEvent(type, {
        bubbles: true,
        cancelable: true,
        clientX: x,
        clientY: y,
        button: 0,
      }),
    );
  };
  const dragDesigner = (chrome?: string): any =>
    fakeDesigner({
      templateName: 't148Drag',
      title: 'D',
      chrome,
      content: [{ type: 'TextEditor', bindingPath: 'v' }],
    });

  it('pointerdown+move on the header switches the dialog to explicit left/top and follows 1:1', () => {
    mount(dragDesigner());
    const dialog = host.querySelector<HTMLElement>('[role="dialog"]')!;
    const title = document.getElementById(
      dialog.getAttribute('aria-labelledby')!,
    )!;
    const header = title.querySelector<HTMLElement>('.gc-dialog-drag-handle')!;
    Object.defineProperty(dialog, 'offsetWidth', {
      value: 200,
      configurable: true,
    });
    Object.defineProperty(dialog, 'offsetHeight', {
      value: 150,
      configurable: true,
    });
    act(() => {
      pointer(header, 'pointerdown', 100, 100);
      pointer(header, 'pointermove', 160, 140);
    });
    expect(dialog.style.getPropertyPriority('left')).toBe('important'); // beats the centreing !important rules
    expect(dialog.style.getPropertyValue('margin')).toBe('0px');
    expect(dialog.style.getPropertyValue('right')).toBe('auto');
    expect(dialog.style.left).toBe('60px'); // jsdom rect is 0,0 — 160-100 follows the pointer exactly
    expect(dialog.style.top).toBe('40px');
    // release: a further move does NOT drag anymore
    act(() => pointer(header, 'pointerup', 160, 140));
    act(() => pointer(header, 'pointermove', 300, 300));
    expect(dialog.style.left).toBe('60px');
    // the header carries the trial `cursor: move` handle styling
    expect(one).toMatch(
      /\.gc-dialog-drag-handle \{ cursor: move; user-select: none; touch-action: none; \}/,
    );
  });

  it('the drag clamps the dialog fully inside the viewport at a 10px margin (trial edges 10,10 / vw-10, vh-10)', () => {
    mount(dragDesigner());
    const dialog = host.querySelector<HTMLElement>('[role="dialog"]')!;
    const title = document.getElementById(
      dialog.getAttribute('aria-labelledby')!,
    )!;
    const header = title.querySelector<HTMLElement>('.gc-dialog-drag-handle')!;
    Object.defineProperty(dialog, 'offsetWidth', {
      value: 200,
      configurable: true,
    });
    Object.defineProperty(dialog, 'offsetHeight', {
      value: 150,
      configurable: true,
    });
    act(() => {
      pointer(header, 'pointerdown', 100, 100);
      pointer(header, 'pointermove', 5, 5); // hard towards the top-left
    });
    expect([dialog.style.left, dialog.style.top]).toEqual(['10px', '10px']);
    act(() => pointer(header, 'pointermove', 950, 800)); // hard towards the bottom-right
    expect([dialog.style.left, dialog.style.top]).toEqual([
      `${window.innerWidth - 200 - 10}px`,
      `${window.innerHeight - 150 - 10}px`,
    ]);
  });

  it('sheet-chrome dialogs never drag', () => {
    mount(dragDesigner('sheet'));
    const dialog = host.querySelector<HTMLElement>('[role="dialog"]')!;
    const header = document.getElementById(
      dialog.getAttribute('aria-labelledby')!,
    )!;
    act(() => {
      pointer(header, 'pointerdown', 100, 100);
      pointer(header, 'pointermove', 200, 200);
    });
    expect(dialog.style.left).toBe('');
  });
  it('pointerdown on the close button does not start a drag', () => {
    mount(dragDesigner());
    const normal = host.querySelector<HTMLElement>('[role="dialog"]')!;
    const close = normal.querySelector<HTMLElement>(
      'button[aria-label="Close"]',
    )!;
    act(() => {
      pointer(close, 'pointerdown', 100, 100);
      pointer(close, 'pointermove', 200, 200);
    });
    expect(normal.style.left).toBe('');
  });
});
