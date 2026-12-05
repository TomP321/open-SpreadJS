// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { DesignerContext, useDesignerVersion } from '../lib/store.ts';
import { ribbonMenuEntries } from '../lib/ribbon/menu-controls/ribbon-menu-model.ts';
import { RibbonMenu } from '../lib/ribbon/menus.tsx';
import type { DesignerApi, RibbonMenuState } from '../lib/designer-api.ts';
import type { CommandState, ICommand } from '../lib/types.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
const commands: Record<string, ICommand> = {
  root: {
    commandName: 'root',
    title: 'Commands',
    type: 'dropdown',
    subCommands: [
      'visible',
      'hidden',
      'disabled',
      'separator',
      'nested',
      'arrowOnly',
    ],
  },
  visible: {
    commandName: 'visible',
    title: 'Visible',
    iconClass: 'ribbon-button-clear-all-menu',
  },
  hidden: { commandName: 'hidden', title: 'Hidden' },
  disabled: { commandName: 'disabled', title: 'Disabled' },
  nested: { commandName: 'nested', title: 'Nested', subCommands: ['child'] },
  child: { commandName: 'child', title: 'Child' },
  arrowOnly: {
    commandName: 'arrowOnly',
    title: 'From Data Table',
    dropdownArrow: true,
  },
  choice: {
    commandName: 'choice',
    title: 'Choice',
    type: 'dropdown',
    dropdownList: [
      { text: 'One', value: 1 },
      { text: 'Two', value: 2 },
    ],
  },
};

function fixture(host: HTMLElement, workbook: GC.Spread.Sheets.Workbook) {
  const listeners = new Set<() => void>();
  let version = 0;
  const states: Record<string, CommandState> = {
    visible: { checked: true },
    hidden: { visible: false },
    disabled: { enabled: false },
    choice: { value: 2 },
  };
  return {
    host,
    resources: {},
    getWorkbook: () => workbook,
    getConfig: () => ({ ribbon: { panels: [] } }),
    getCommand: (name: string) => commands[name],
    getCommandState: (name: string) => states[name] ?? {},
    openMenu: null as RibbonMenuState | null,
    _menuOwner: null as HTMLElement | null,
    _menuToggleClosedByPress: false,
    executeCommand: vi.fn(),
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getVersion: () => version,
    invalidate: () => {
      version++;
      listeners.forEach((listener) => listener());
    },
  };
}

describe('Ant Design ribbon command menus', () => {
  let host: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;
  let workbook: GC.Spread.Sheets.Workbook;
  let designer: ReturnType<typeof fixture>;
  const row = (label: string): HTMLElement =>
    host.querySelector(`[role="menuitem"][aria-label="${label}"]`)!;
  const show = (command: string): void =>
    act(() => {
      designer.openMenu = {
        command,
        anchor: new DOMRect(),
        nonce: 1,
        level: 0,
      };
      designer.invalidate();
    });
  const press = (element: HTMLElement): void =>
    act(() => {
      element.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
      element.click();
    });
  const key = (element: HTMLElement, name: string): void =>
    act(() => {
      element.dispatchEvent(
        new KeyboardEvent('keydown', { key: name, bubbles: true }),
      );
    });

  beforeEach(() => {
    host = document.createElement('div');
    document.body.append(host);
    workbook = new GC.Spread.Sheets.Workbook();
    designer = fixture(host, workbook);
    root = createRoot(host);
    const Surface = (): React.ReactElement => {
      useDesignerVersion();
      return React.createElement(RibbonMenu);
    };
    // Fixture implements the Designer API fields that the ribbon menu reads.
    act(() =>
      root.render(
        React.createElement(
          DesignerContext.Provider,
          { value: designer as unknown as DesignerApi },
          React.createElement(Surface),
        ),
      ),
    );
  });
  afterEach(() => {
    act(() => root.unmount());
    workbook.destroy();
    host.remove();
  });

  it('preserves visibility, disabled and checked state, command id and direct dispatch', () => {
    show('root');
    expect(row('Hidden')).toBeNull();
    expect(row('Disabled').getAttribute('aria-disabled')).toBe('true');
    expect(row('Visible').classList.contains('ant-menu-item-selected')).toBe(
      true,
    );
    expect(row('Visible').getAttribute('data-command')).toBe('menu.visible');
    expect(row('Visible').querySelector('svg')).not.toBeNull();
    expect(host.querySelector('[role="separator"]')).not.toBeNull();
    press(row('Disabled'));
    expect(designer.executeCommand).not.toHaveBeenCalled();
    press(row('From Data Table'));
    expect(designer.executeCommand).toHaveBeenCalledExactlyOnceWith(
      'arrowOnly',
      'arrowOnly',
    );
    expect(designer.openMenu).toBeNull();
  });

  it('preserves configured separators, headings, flattened groups and object children', () => {
    // The fixture supplies the same command and state methods used by the menu model.
    const entries = ribbonMenuEntries(designer as unknown as DesignerApi, [
      { command: { title: 'Group title' } },
      { children: ['hidden', 'visible', { type: 'separator' }] },
      { command: 'nested', children: ['arrowOnly'] },
    ]);
    expect(entries.map((entry) => entry.kind)).toEqual([
      'heading',
      'command',
      'divider',
      'command',
    ]);
    expect(entries[0]).toMatchObject({ title: 'Group title' });
    expect(entries[1]).toMatchObject({ name: 'visible', checked: true });
    expect(entries[3]).toMatchObject({
      name: 'nested',
      children: ['arrowOnly'],
    });
  });

  it('opens a nested menu without running the parent and dispatches the child', () => {
    show('root');
    act(() =>
      row('Nested').dispatchEvent(
        new MouseEvent('mouseover', { bubbles: true }),
      ),
    );
    expect(row('Nested').getAttribute('aria-expanded')).toBe('true');
    expect(row('Child')).not.toBeNull();
    press(row('Child'));
    expect(designer.executeCommand).toHaveBeenCalledExactlyOnceWith(
      'child',
      'child',
    );
    expect(designer.openMenu).toBeNull();
  });

  it('supports keyboard entry and return from a submenu, and Escape dismisses the stack', () => {
    show('root');
    act(() => row('Nested').focus());
    key(row('Nested'), 'ArrowRight');
    expect(row('Nested').getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(row('Child'));
    key(row('Child'), 'ArrowLeft');
    expect(row('Child')).toBeNull();
    expect(document.activeElement).toBe(row('Nested'));
    key(row('Nested'), 'Escape');
    expect(designer.openMenu).toBeNull();
    expect(designer.executeCommand).not.toHaveBeenCalled();
  });

  it('keeps selected list entries and dispatches the original numeric payload', () => {
    show('choice');
    expect(row('Two').classList.contains('ant-menu-item-selected')).toBe(true);
    press(row('One'));
    expect(designer.executeCommand).toHaveBeenCalledExactlyOnceWith(
      'choice',
      'choice',
      1,
    );
    expect(designer.openMenu).toBeNull();
  });

  it('undoes and redoes exactly the displayed history depth on pointer press', () => {
    const sheet = workbook.getActiveSheet();
    sheet.setValue(0, 0, 'original');
    for (const newValue of ['first', 'second', 'third']) {
      workbook.commandManager().execute({
        cmd: 'editCell',
        sheetName: sheet.name(),
        row: 0,
        col: 0,
        newValue,
      });
    }
    show('undoList');
    const historyRows = (): HTMLElement[] =>
      Array.from(
        host.querySelectorAll('[role="menuitem"][aria-label="Edit Cell"]'),
      );
    expect(historyRows()).toHaveLength(3);
    press(historyRows()[1]);
    expect(sheet.getValue(0, 0)).toBe('first');
    expect(workbook.undoManager().getUndoStack()).toHaveLength(1);
    expect(designer.openMenu).toBeNull();
    show('redoList');
    expect(historyRows()).toHaveLength(2);
    press(historyRows()[1]);
    expect(sheet.getValue(0, 0)).toBe('third');
    expect(workbook.undoManager().getRedoStack()).toHaveLength(0);
  });
});
