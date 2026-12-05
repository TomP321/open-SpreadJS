// @vitest-environment jsdom
/*
 * TASK 130 — Designer accessibility tree (NVDA / Narrator), all expectations measured on
 * the running official Designer (`?side=official&platform=win`, 2026-11-28):
 *  - ribbon dropdown buttons (`gc-designer-ribbon-list`) expose aria-expanded, flipped with the menu;
 *  - ribbon combo boxes expose role=combobox + aria-expanded; the editable ones (Font Family,
 *    Number Format) are Tab stops, the Font Size wrapper and the color pickers are not;
 *  - the group split-button caret is not a Tab stop (the official one has tabindex=-1);
 *  - the name box is `role=combobox aria-label="Name Box" aria-expanded aria-autocomplete=list`;
 *  - the fx buttons announce "Cancel Edit" / "Commit Edit" / "Insert Function";
 *  - the formula text box is unnamed and NOT in the Tab order;
 *  - dialogs expose role=dialog and a name matching the title (B5).
 */
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { DesignerContext } from '../lib/store.ts';
import { FormulaBar } from '../lib/app.tsx';
import {
  DropdownControl,
  ComboBoxControl,
  ColorPickerControl,
} from '../lib/ribbon/controls.tsx';
import { DialogHost } from '../lib/dialogs/DialogHost.tsx';
import { MessageBoxHost } from '../lib/dialogs/MessageBoxHost.tsx';
import { MessageBoxButtons, MessageBoxIcon } from '../lib/types.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value: () => null,
  configurable: true,
});

function makeDesigner(
  workbook: GC.Spread.Sheets.Workbook,
  commands: Record<string, unknown> = {},
): Record<string, unknown> {
  let version = 0;
  const listeners = new Set<() => void>();
  return {
    getWorkbook: () => workbook,
    getConfig: () => ({ ribbon: { tabs: [] }, panels: [] }),
    getCommand: (name: string) => commands[name],
    getCommandState: () => ({ enabled: true }),
    subscribe: (cb: () => void) => {
      listeners.add(cb);
      return (): void => {
        listeners.delete(cb);
      };
    },
    getVersion: () => version,
    invalidate: () => {
      version++;
      for (const cb of listeners) cb();
    },
    resources: {},
    openMenu: null,
    commitReference: () => undefined,
    commitFormula: () => undefined,
    showInsertFunction: () => undefined,
    _formulaInsertion: null,
  };
}

describe('TASK 130 ribbon dropdown ARIA', () => {
  let workbook: GC.Spread.Sheets.Workbook;
  let designer: ReturnType<typeof makeDesigner>;
  let host: HTMLElement;
  let root: ReturnType<typeof createRoot>;

  const borderCommand = {
    type: 'dropdown',
    title: 'Border',
    iconClass: 'border',
  };
  const fontCommand = {
    type: 'comboBox',
    title: 'Font Family',
    comboWidth: 128,
  };

  const render = (): void => {
    act(() =>
      root.render(
        React.createElement(
          DesignerContext.Provider,
          { value: designer as never },
          React.createElement(DropdownControl, {
            name: 'border',
            node: undefined as never,
          }),
          React.createElement(ComboBoxControl, {
            name: 'fontFamily',
            command: fontCommand as never,
            state: { enabled: true, value: 'Calibri' } as never,
            title: 'Font Family',
            text: 'Font Family',
            editable: true,
          }),
          React.createElement(ComboBoxControl, {
            name: 'fontSize',
            command: { type: 'comboBox', title: 'Font Size' } as never,
            state: { enabled: true, value: 11 } as never,
            title: 'Font Size',
            text: 'Font Size',
            editable: true,
          }),
          React.createElement(ColorPickerControl, {
            name: 'backColor',
            command: {
              type: 'dropdown',
              title: 'Background Color',
              iconClass: 'fill',
            } as never,
            state: { enabled: true, color: '#ffff00' } as never,
            title: 'Background Color',
            disabled: false,
          }),
        ),
      ),
    );
  };

  beforeEach(() => {
    workbook = new GC.Spread.Sheets.Workbook();
    workbook.setSheetCount(1);
    designer = makeDesigner(workbook, { border: borderCommand });
    host = document.createElement('div');
    root = createRoot(host);
    render();
  });
  afterEach(() => {
    act(() => root.unmount());
    workbook.destroy?.();
  });

  it('dropdown buttons carry aria-haspopup + aria-expanded=false while closed', () => {
    const list = host.querySelector<HTMLElement>(
      'button[aria-label="Border"][aria-haspopup="true"]',
    )!;
    expect(list.getAttribute('role')).toBe('button');
    expect(list.getAttribute('aria-haspopup')).toBe('true');
    expect(list.getAttribute('aria-expanded')).toBe('false');
  });

  it('the open ribbon menu flips aria-expanded to true', () => {
    designer.openMenu = { command: 'border' } as never;
    render();
    expect(
      host
        .querySelector<HTMLElement>(
          'button[aria-label="Border"][aria-haspopup="true"]',
        )!
        .getAttribute('aria-expanded'),
    ).toBe('true');
  });

  it('combos are named comboboxes with aria-expanded; only the trial tab stops are focusable', () => {
    const font = host.querySelector<HTMLElement>(
      '[data-command="ribbon.fontFamily"]',
    )!;
    expect(font.getAttribute('role')).toBe('combobox');
    expect(font.getAttribute('aria-label')).toBe('Font Family');
    expect(font.getAttribute('aria-expanded')).toBe('false');
    expect(font.tabIndex).toBe(0);
    const size = host.querySelector<HTMLElement>(
      '[data-command="ribbon.fontSize"]',
    )!;
    expect(size.getAttribute('role')).toBe('combobox');
    expect(size.tabIndex).toBe(-1);
    const color = host.querySelector<HTMLElement>(
      '[role="combobox"][aria-label="Background Color"]',
    )!;
    expect(color.getAttribute('role')).toBe('combobox');
    expect(color.getAttribute('aria-label')).toBe('Background Color');
    expect(color.getAttribute('aria-expanded')).toBe('false');
    expect(color.tabIndex).toBe(-1);
  });
});

describe('TASK 130 formula bar ARIA', () => {
  let workbook: GC.Spread.Sheets.Workbook;
  let designer: ReturnType<typeof makeDesigner>;
  let host: HTMLElement;
  let root: ReturnType<typeof createRoot>;

  beforeEach(() => {
    workbook = new GC.Spread.Sheets.Workbook();
    workbook.setSheetCount(1);
    designer = makeDesigner(workbook);
    host = document.createElement('div');
    root = createRoot(host);
    act(() =>
      root.render(
        React.createElement(
          DesignerContext.Provider,
          { value: designer as never },
          React.createElement(FormulaBar),
        ),
      ),
    );
  });
  afterEach(() => {
    act(() => root.unmount());
    workbook.destroy?.();
  });

  it('the name box is a labelled combobox with aria-expanded and aria-autocomplete', () => {
    const nb = host.querySelector<HTMLInputElement>('.gc-name-box-selector')!;
    expect(nb.getAttribute('role')).toBe('combobox');
    expect(nb.getAttribute('aria-label')).toBe('Name Box');
    expect(nb.getAttribute('aria-expanded')).toBe('false');
    expect(nb.getAttribute('aria-autocomplete')).toBe('list');
  });

  it('fx buttons announce "Cancel Edit" / "Commit Edit" / "Insert Function"', () => {
    expect(
      host
        .querySelector('button[aria-label="Cancel Edit"]')!
        .getAttribute('aria-label'),
    ).toBe('Cancel Edit');
    expect(
      host
        .querySelector('button[aria-label="Commit Edit"]')!
        .getAttribute('aria-label'),
    ).toBe('Commit Edit');
    expect(
      host
        .querySelector('button[aria-label="Insert Function"]')!
        .getAttribute('aria-label'),
    ).toBe('Insert Function');
  });

  it('the formula text box is unnamed and not in the Tab order (official)', () => {
    const input = host.querySelector<HTMLInputElement>(
      '.gc-designer-formula-input',
    )!;
    expect(input.getAttribute('aria-label')).toBeNull();
    expect(input.tabIndex).toBe(-1);
  });
});

describe('TASK 130 dialog ARIA', () => {
  it('mounted dialog roots expose role=dialog and the title as accessible name', () => {
    const host = document.createElement('div');
    document.body.append(host);
    const root = createRoot(host);
    const designer = {
      resources: { ok: 'OK', cancel: 'Cancel', messageTitle: 'Warning' },
      dialog: {
        name: 'a11yTest',
        template: { title: 'Settings', content: [] },
        data: {},
      },
      messageBox: {
        title: '${res.messageTitle}',
        text: 'Check your settings',
        buttons: MessageBoxButtons.okCancel,
        icon: MessageBoxIcon.warning,
        nonce: 1,
      },
      closeDialog: () => undefined,
      closeMessageBox: () => undefined,
    };
    try {
      // The mounted hosts need only the dialog state and closing callbacks from Designer.
      act(() =>
        root.render(
          React.createElement(
            React.Fragment,
            null,
            React.createElement(DialogHost, { designer: designer as never }),
            React.createElement(MessageBoxHost, {
              designer: designer as never,
            }),
          ),
        ),
      );
      const dialogs = [...document.querySelectorAll('[role="dialog"]')];
      expect(dialogs).toHaveLength(2);
      const names = dialogs.map(
        (dialog) =>
          dialog.getAttribute('aria-label') ??
          dialog
            .getAttribute('aria-labelledby')
            ?.split(/\s+/)
            .map((id) => document.getElementById(id)?.textContent)
            .join(' '),
      );
      expect(names).toEqual(expect.arrayContaining(['Settings', 'Warning']));
    } finally {
      act(() => root.unmount());
      host.remove();
    }
  });
});
