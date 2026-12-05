// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DesignerContext, useDesignerVersion } from '../lib/store.ts';
import type { DesignerApi, RibbonMenuState } from '../lib/designer-api.ts';
import type { ICommand, CommandState } from '../lib/types.ts';
import {
  ClassicGroup,
  CollapsedGroup,
  DropdownControl,
} from '../lib/ribbon/controls.tsx';
import { dismissRibbonMenu } from '../lib/ribbon/menu-dismissal.ts';
import { ShapeStylesMoreSpinner } from '../lib/ribbon/dropdown-controls/ShapeStylesMoreSpinner.tsx';
import { GroupFlyoutContext } from '../lib/ribbon/dropdown-controls/group-flyout-context.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const commands: Record<string, ICommand> = {
  border: {
    commandName: 'border',
    type: 'dropdown',
    title: 'Border',
    iconClass: 'border',
  },
  pasteAll: {
    commandName: 'pasteAll',
    type: 'dropdown',
    title: 'Paste',
    text: 'Paste',
    bigButton: true,
  },
  insertShape: {
    commandName: 'insertShape',
    type: 'dropdown',
    title: 'Shapes',
    text: 'Shapes',
    bigButton: true,
  },
  more: { commandName: 'more', type: 'dropdown', title: 'More Options' },
};

function fixture() {
  const listeners = new Set<() => void>();
  let version = 0;
  const states: Record<string, CommandState> = {};
  return {
    states,
    resources: {},
    getConfig: () => ({ ribbon: { panels: [] } }),
    getCommand: (name: string) => commands[name],
    getCommandState: (name: string) => states[name] ?? {},
    openMenu: null as RibbonMenuState | null,
    _menuOwner: null as HTMLElement | null,
    _menuToggleClosedByPress: false,
    executeCommand: vi.fn(),
    showFormatCells: vi.fn(),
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

describe('ribbon caret controls (TASK 150, Ant Design)', () => {
  let host: HTMLElement;
  let root: ReturnType<typeof createRoot>;
  let designer: ReturnType<typeof fixture>;
  const control = (name: string): HTMLElement =>
    host.querySelector(`[data-command="ribbon.${name}"]`)!;
  const caret = (name: string): HTMLButtonElement =>
    control(name).querySelector('button[aria-haspopup="true"]')!;
  const main = (name: string): HTMLButtonElement =>
    control(name).querySelector('button:not([aria-haspopup])')!;
  const press = (element: HTMLElement): void =>
    act(() => {
      dismissRibbonMenu(designer, designer.openMenu, element);
      element.click();
    });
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
          React.createElement(DropdownControl, { key: name, name }),
        ),
        React.createElement(
          GroupFlyoutContext.Provider,
          { value: true },
          React.createElement(DropdownControl, { name: 'nested' }),
        ),
        React.createElement(CollapsedGroup, {
          group: {
            label: 'Cells',
            thumbnailGroupId: 'cells',
            commandGroup: {},
          },
          panelId: 'home',
        }),
        React.createElement(ClassicGroup, {
          group: {
            label: 'Font',
            indicator: 'indicatorFonts',
            commandGroup: {},
          },
        }),
        React.createElement(ShapeStylesMoreSpinner),
      );
    };
    // The fixture implements the subset of the Designer API read by the ribbon controls.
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

  it('exposes a named native caret button and opens the menu with its control as owner', () => {
    expect(caret('border').getAttribute('aria-label')).toBe('Border');
    expect(caret('border').tabIndex).toBe(-1);
    expect(caret('border').getAttribute('aria-expanded')).toBe('false');
    expect(getComputedStyle(caret('border')).cursor).toBe('pointer');
    press(caret('border'));
    expect(designer.openMenu?.command).toBe('border');
    expect(designer._menuOwner).toBe(control('border'));
    expect(caret('border').getAttribute('aria-expanded')).toBe('true');
    press(caret('border'));
    expect(designer.openMenu).toBeNull();
    expect(caret('border').getAttribute('aria-expanded')).toBe('false');
  });

  it('keeps both halves truly disabled when command state disables them', () => {
    act(() => {
      designer.states.border = { enabled: false };
      designer.invalidate();
    });
    expect(main('border').disabled).toBe(true);
    expect(caret('border').disabled).toBe(true);
    press(main('border'));
    press(caret('border'));
    expect(designer.executeCommand).not.toHaveBeenCalled();
    expect(designer.openMenu).toBeNull();
  });

  it('runs the main half of splits without opening the gallery', () => {
    press(main('border'));
    press(main('pasteAll'));
    expect(designer.executeCommand.mock.calls).toEqual([
      ['bottomBorder', 'border'],
      ['pasteAll', 'pasteAll'],
    ]);
    expect(designer.openMenu).toBeNull();
    press(caret('pasteAll'));
    expect(designer.openMenu?.command).toBe('pasteAll');
    expect(designer.executeCommand).toHaveBeenCalledTimes(2);
  });

  it('opens non-split dropdowns from either half and supports caret-only overflow', () => {
    press(main('insertShape'));
    expect(designer.openMenu?.command).toBe('insertShape');
    press(caret('more'));
    expect(designer.openMenu?.command).toBe('more');
    expect(designer.executeCommand).not.toHaveBeenCalled();
  });

  it('anchors collapsed groups and keeps their indicator launcher working', () => {
    const groupCaret = caret('ribbonGroupId.cells');
    expect(groupCaret.getAttribute('aria-label')).toBe('Cells');
    expect(groupCaret.tabIndex).toBe(-1);
    press(groupCaret);
    expect(designer.openMenu?.command).toBe('group:home:Cells');
    expect(designer._menuOwner).toBe(control('ribbonGroupId.cells'));
    expect(caret('ribbonGroupId.cells').getAttribute('aria-expanded')).toBe(
      'true',
    );
    press(caret('ribbonGroupId.cells'));
    expect(designer.openMenu).toBeNull();
    press(
      host.querySelector<HTMLButtonElement>(
        'button[aria-label="indicatorFonts"]',
      )!,
    );
    expect(designer.showFormatCells).toHaveBeenCalledExactlyOnceWith('font');
  });

  it('opens the Shape Styles gallery from its named launcher', () => {
    const launcher = control('shapeStylesMore');
    expect(launcher.tagName).toBe('BUTTON');
    expect(launcher.getAttribute('aria-label')).toBe('Shape Styles');
    press(launcher);
    expect(designer.openMenu?.command).toBe('shapeStylesMore');
  });

  it('keeps the parent popup when a nested trigger opens its list', () => {
    const parent = {
      command: 'group:home:Editing',
      anchor: new DOMRect(),
      level: 0,
      nonce: 1,
    };
    act(() => {
      designer.openMenu = parent;
      designer.invalidate();
    });
    act(() => caret('nested').click());
    expect(designer.openMenu?.command).toBe('nested');
    expect(designer.openMenu?.parent).toBe(parent);
  });
});
