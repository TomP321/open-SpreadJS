// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CommandControl, FontSizeControl } from '../lib/ribbon/controls.tsx';
import { ComboMenu } from '../lib/ribbon/combo-controls/ComboMenu.tsx';
import { DesignerContext, useDesignerVersion } from '../lib/store.ts';
import type { DesignerApi, RibbonMenuState } from '../lib/designer-api.ts';
import type { ICommand, CommandState } from '../lib/types.ts';
import { dismissRibbonMenu } from '../lib/ribbon/menu-dismissal.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const commands: Record<string, ICommand> = {
  fontFamily: {
    commandName: 'fontFamily',
    title: 'Font Family',
    type: 'comboBox',
    dropdownList: [
      { text: 'Calibri', value: 'Calibri' },
      { text: 'Arial', value: 'Arial' },
    ],
  },
  fontSize: {
    commandName: 'fontSize',
    title: 'Font Size',
    type: 'editableSelect',
  },
  fitPageScale: {
    commandName: 'fitPageScale',
    title: 'Scale',
    type: 'spinner',
  },
  fitPageWidth: {
    commandName: 'fitPageWidth',
    title: 'Width',
    type: 'comboBox',
    dropdownList: [
      { text: 'Automatic', value: 'Automatic' },
      { text: '1 page', value: '1 page' },
    ],
  },
  ribbonNumberFormat: {
    commandName: 'ribbonNumberFormat',
    title: 'Number Format',
    type: 'comboBox',
  },
  marginSelector: {
    commandName: 'marginSelector',
    title: 'Margins',
    type: 'SolidSpreadTemplate',
  },
};

function fixture() {
  let version = 0;
  const listeners = new Set<() => void>();
  const states: Record<string, CommandState> = {
    fontFamily: { value: 'Calibri' },
    fontSize: { value: 11 },
    fitPageScale: { value: 100 },
    fitPageWidth: { value: 'Automatic' },
    ribbonNumberFormat: { value: '0.00', text: 'Number' },
    marginSelector: { text: 'Normal' },
  };
  return {
    resources: {},
    states,
    openMenu: null as RibbonMenuState | null,
    _menuOwner: null as HTMLElement | null,
    _menuToggleClosedByPress: false,
    getCommand: (name: string) => commands[name],
    getCommandState: (name: string) => states[name] ?? {},
    executeCommand: vi.fn(
      (name: string, _property: string, value?: unknown) => {
        states[name] = { ...states[name], value };
      },
    ),
    showFormatCells: vi.fn(),
    invalidate() {
      version++;
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getVersion: () => version,
  };
}

describe('Ant Design ribbon combos and spinner', () => {
  let designer: ReturnType<typeof fixture>;
  let host: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;
  const input = (label: string): HTMLInputElement =>
    host.querySelector(`input[aria-label="${label}"]`)!;
  const button = (label: string): HTMLButtonElement =>
    host.querySelector(`button[aria-label="${label}"]`)!;
  const change = (field: HTMLInputElement, value: string): void => {
    act(() => {
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )!.set!.call(field, value);
      field.dispatchEvent(new Event('input', { bubbles: true }));
    });
  };
  const press = (field: HTMLElement, key: string): void => {
    act(() => {
      field.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      field.dispatchEvent(new KeyboardEvent('keyup', { key, bubbles: true }));
    });
  };
  const option = (text: string): HTMLButtonElement =>
    [...host.querySelectorAll<HTMLButtonElement>('[role="option"]')].find(
      (item) => item.textContent === text,
    )!;
  beforeEach(() => {
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
    designer = fixture();
    const Surface = (): React.ReactElement => {
      useDesignerVersion();
      return React.createElement(
        React.Fragment,
        null,
        ...Object.keys(commands).map((name) =>
          React.createElement(CommandControl, { key: name, name }),
        ),
        React.createElement(FontSizeControl, {
          name: 'legacySize',
          command: commands.fontSize,
          state: designer.states.legacySize ?? { value: 11 },
          title: 'Legacy Size',
        }),
        designer.openMenu &&
          React.createElement(ComboMenu, {
            command: designer.openMenu.command,
          }),
      );
    };
    // Fixture supplies the subset of the Designer API consumed by these controls.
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
    host.remove();
  });

  it('commits editable text and numeric font size on Enter, but cancels draft on Escape and blur', () => {
    const font = input('Font Family');
    act(() => font.focus());
    change(font, 'Arial');
    press(font, 'Enter');
    expect(designer.executeCommand).toHaveBeenLastCalledWith(
      'fontFamily',
      'fontFamily',
      'Arial',
    );
    act(() => designer.invalidate());
    change(font, 'discard');
    press(font, 'Escape');
    expect(font.value).toBe('Arial');
    change(font, 'discard again');
    act(() => font.blur());
    expect(font.value).toBe('Arial');
    const size = input('Font Size');
    act(() => size.focus());
    change(size, '18');
    press(size, 'Enter');
    expect(designer.executeCommand).toHaveBeenLastCalledWith(
      'fontSize',
      'fontSize',
      18,
    );
    expect(designer.executeCommand).toHaveBeenCalledTimes(2);
  });

  it('opens the font list, reports selection, commits an option and toggles closed on owner press', () => {
    act(() => button('Font Family').click());
    expect(designer.openMenu?.command).toBe('fontFamily');
    expect(option('Calibri').getAttribute('aria-selected')).toBe('true');
    expect(option('Arial').getAttribute('aria-selected')).toBe('false');
    act(() => option('Arial').click());
    expect(designer.executeCommand).toHaveBeenLastCalledWith(
      'fontFamily',
      'fontFamily',
      'Arial',
    );
    expect(designer.openMenu).toBeNull();
    expect(input('Font Family').value).toBe('Arial');
    act(() => button('Font Family').click());
    act(() => {
      dismissRibbonMenu(designer, designer.openMenu, button('Font Family'));
      button('Font Family').click();
    });
    expect(designer.openMenu).toBeNull();
  });

  it('opens the font size list from the caret instead of re-applying the current size', () => {
    act(() => button('Font Size').click());
    expect(designer.openMenu?.command).toBe('fontSize');
    expect(designer.executeCommand).not.toHaveBeenCalled();
  });

  it('keeps static fit-page choices and the number-format More action', () => {
    expect(button('Width').textContent).toContain('Automatic');
    act(() => button('Width').click());
    act(() => option('1 page').click());
    expect(designer.executeCommand).toHaveBeenLastCalledWith(
      'fitPageWidth',
      'fitPageWidth',
      '1 page',
    );
    expect(input('Number Format').value).toBe('Number');
    act(() => input('Number Format').click());
    expect(designer.openMenu?.command).toBe('ribbonNumberFormat');
    const more = [
      ...host.querySelectorAll<HTMLButtonElement>('[role="menuitem"]'),
    ].find((item) => item.textContent === 'More Number Formats...')!;
    act(() => more.click());
    expect(designer.showFormatCells).toHaveBeenCalledExactlyOnceWith('number');
    expect(designer.openMenu).toBeNull();
  });

  it('clamps scale commits, restores invalid drafts, and increments or decrements by one', () => {
    const scale = input('Scale');
    expect(scale.getAttribute('role')).toBe('spinbutton');
    expect(scale.value).toBe('100%');
    act(() => scale.focus());
    change(scale, '500%');
    press(scale, 'Enter');
    expect(designer.executeCommand).toHaveBeenLastCalledWith(
      'fitPageScale',
      'fitPageScale',
      400,
    );
    act(() => designer.invalidate());
    expect(scale.value).toBe('400%');
    change(scale, 'invalid');
    press(scale, 'Enter');
    expect(scale.value).toBe('400%');
    expect(designer.executeCommand).toHaveBeenCalledTimes(1);
    act(() => button('Decrease Scale').click());
    expect(designer.executeCommand).toHaveBeenLastCalledWith(
      'fitPageScale',
      'fitPageScale',
      399,
    );
    act(() => designer.invalidate());
    act(() => button('Increase Scale').click());
    expect(designer.executeCommand).toHaveBeenLastCalledWith(
      'fitPageScale',
      'fitPageScale',
      400,
    );
    act(() => designer.invalidate());
    change(scale, '-5%');
    act(() => scale.blur());
    expect(designer.executeCommand).toHaveBeenLastCalledWith(
      'fitPageScale',
      'fitPageScale',
      10,
    );
  });

  it('preserves preset parent routing, legacy size commit and disabled controls', () => {
    act(() => button('Margins').click());
    expect(designer.openMenu?.command).toBe('margins');
    expect(designer.executeCommand).not.toHaveBeenCalled();
    const legacy = input('Legacy Size');
    act(() => legacy.focus());
    change(legacy, '22');
    press(legacy, 'Enter');
    expect(designer.executeCommand).toHaveBeenLastCalledWith(
      'legacySize',
      'legacySize',
      22,
    );
    act(() => {
      designer.states.fontFamily.enabled = false;
      designer.states.fitPageScale.uiDisabled = true;
      designer.states.marginSelector.enabled = false;
      designer.invalidate();
    });
    expect(input('Font Family').disabled).toBe(true);
    expect(button('Font Family').disabled).toBe(true);
    expect(input('Scale').disabled).toBe(true);
    expect(button('Margins').disabled).toBe(true);
  });
});
