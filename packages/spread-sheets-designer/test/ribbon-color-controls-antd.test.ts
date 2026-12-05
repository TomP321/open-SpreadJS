// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { CommandControl } from '../lib/ribbon/controls.tsx';
import { RibbonMenu } from '../lib/ribbon/menus.tsx';
import { DesignerContext, useDesignerVersion } from '../lib/store.ts';
import type { DesignerApi, RibbonMenuState } from '../lib/designer-api.ts';
import type { CommandState, ICommand } from '../lib/types.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const commands: Record<string, ICommand> = {
  backColor: {
    commandName: 'backColor',
    title: 'Background Color',
    type: 'colorPicker',
    iconClass: 'back-color-icon',
  },
  foreColor: {
    commandName: 'foreColor',
    title: 'Font Color',
    type: 'colorPicker',
    iconClass: 'fore-color-icon',
  },
  sparklineColor: {
    commandName: 'sparklineColor',
    title: 'Sparkline Color',
    text: 'Sparkline Color',
    type: 'colorPicker',
    maxWidth: 120,
  },
  focusCellColor: {
    commandName: 'focusCellColor',
    title: 'Focus Cell Color',
    type: 'colorPicker',
  },
  colorParent: {
    commandName: 'colorParent',
    title: 'Color parent',
    type: 'dropdown',
    subCommands: ['foreColor'],
  },
};

function fixture(host: HTMLElement, workbook: GC.Spread.Sheets.Workbook) {
  const listeners = new Set<() => void>();
  let version = 0;
  const states: Record<string, CommandState> = {
    backColor: { color: '#123456' },
  };
  return {
    host,
    states,
    resources: {},
    getWorkbook: () => workbook,
    getConfig: () => ({ ribbon: { panels: [] } }),
    getCommand: (name: string) => commands[name],
    getCommandState: (name: string) => states[name] ?? {},
    openMenu: null as RibbonMenuState | null,
    _menuOwner: null as HTMLElement | null,
    _menuToggleClosedByPress: false,
    executeCommand: vi.fn(),
    showDialog: vi.fn(
      (
        _name: string,
        _data: Record<string, unknown>,
        _apply: (data: Record<string, unknown>) => void,
      ) => undefined,
    ),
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

describe('Ant Design ribbon color controls', () => {
  let host: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;
  let workbook: GC.Spread.Sheets.Workbook;
  let designer: ReturnType<typeof fixture>;
  const button = (label: string): HTMLButtonElement =>
    host.querySelector(`button[aria-label="${label}"]`)!;
  const combo = (label: string): HTMLElement =>
    host.querySelector(`[role="combobox"][aria-label="${label}"]`)!;
  const press = (element: HTMLElement): void => {
    act(() => {
      element.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
      element.click();
    });
  };
  beforeEach(() => {
    host = document.createElement('div');
    document.body.append(host);
    workbook = new GC.Spread.Sheets.Workbook();
    designer = fixture(host, workbook);
    root = createRoot(host);
    const Surface = (): React.ReactElement => {
      useDesignerVersion();
      return React.createElement(
        React.Fragment,
        null,
        ...Object.keys(commands)
          .filter((name) => name !== 'colorParent')
          .map((name) =>
            React.createElement(CommandControl, { name, key: name }),
          ),
        React.createElement(RibbonMenu),
      );
    };
    // This fixture implements the Designer API subset read by the ribbon and its menu.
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

  it('opens the named palette from the native button, retains all color choices and dispatches the theme tint name', () => {
    expect(combo('Background Color').getAttribute('aria-expanded')).toBe(
      'false',
    );
    expect(button('Background Color').disabled).toBe(false);
    expect(getComputedStyle(button('Background Color')).cursor).toBe('pointer');
    press(button('Background Color'));
    expect(combo('Background Color').getAttribute('aria-expanded')).toBe(
      'true',
    );
    expect(
      host.querySelectorAll('[role="group"][aria-label="Theme Colors"] button'),
    ).toHaveLength(60);
    expect(
      host.querySelectorAll(
        '[role="group"][aria-label="Standard Colors"] button',
      ),
    ).toHaveLength(10);
    press(button('Accent 1 80'));
    expect(designer.executeCommand).toHaveBeenCalledExactlyOnceWith(
      'backColor',
      'backColor',
      'Accent 1 80',
    );
    expect(designer.openMenu).toBeNull();
    expect(combo('Background Color').getAttribute('aria-expanded')).toBe(
      'false',
    );
  });

  it('keeps upper-case standard color values, null and the focus-cell exception', () => {
    press(button('Font Color'));
    press(button('#C00000'));
    expect(designer.executeCommand).toHaveBeenLastCalledWith(
      'foreColor',
      'foreColor',
      '#C00000',
    );
    press(button('Background Color'));
    press(button('No Color'));
    expect(designer.executeCommand).toHaveBeenLastCalledWith(
      'backColor',
      'backColor',
      null,
    );
    press(button('Focus Cell Color'));
    expect(button('No Color')).toBeNull();
    expect(button('More Colors...')).not.toBeNull();
  });

  it('opens the existing More Colors template and preserves its RGB and blank callback values', () => {
    press(button('Sparkline Color'));
    press(button('More Colors...'));
    expect(designer.openMenu).toBeNull();
    expect(designer.showDialog).toHaveBeenCalledExactlyOnceWith(
      'tabColorDialog',
      { red: '', green: '', blue: '', current: '#FFFFFF' },
      expect.any(Function),
    );
    const apply = designer.showDialog.mock.calls[0][2];
    expect(designer.executeCommand).not.toHaveBeenCalled();
    act(() => apply({ red: 256, green: 17, blue: -1 }));
    expect(designer.executeCommand).toHaveBeenLastCalledWith(
      'sparklineColor',
      'sparklineColor',
      '#FF1100',
    );
    act(() => apply({ red: '', green: '', blue: '' }));
    expect(designer.executeCommand).toHaveBeenLastCalledWith(
      'sparklineColor',
      'sparklineColor',
      null,
    );
  });

  it('dispatches a color inside a nested menu without executing the parent command', () => {
    act(() => {
      designer.openMenu = {
        command: 'colorParent',
        anchor: new DOMRect(),
        nonce: 1,
        level: 0,
      };
      designer.invalidate();
    });
    const submenu = host.querySelector<HTMLElement>(
      '[role="menuitem"][aria-label="Font Color"]',
    )!;
    act(() => submenu.click());
    press(button('Accent 2'));
    expect(designer.executeCommand).toHaveBeenCalledExactlyOnceWith(
      'foreColor',
      'foreColor',
      'Accent 2',
    );
    expect(designer.openMenu).toBeNull();
  });

  it('toggles the owner closed, dismisses on Escape and refuses disabled controls', () => {
    press(button('Background Color'));
    press(button('Background Color'));
    expect(designer.openMenu).toBeNull();
    press(button('Sparkline Color'));
    act(() =>
      document.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      ),
    );
    expect(designer.openMenu).toBeNull();
    act(() => {
      designer.states.foreColor = { enabled: false };
      designer.states.sparklineColor = { uiDisabled: true };
      designer.invalidate();
    });
    for (const label of ['Font Color', 'Sparkline Color']) {
      expect(button(label).disabled).toBe(true);
      press(button(label));
      expect(designer.openMenu).toBeNull();
    }
    expect(designer.executeCommand).not.toHaveBeenCalled();
  });
});
