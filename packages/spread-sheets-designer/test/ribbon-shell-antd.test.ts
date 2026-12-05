// @vitest-environment jsdom
import React, { act } from 'react';
import { ConfigProvider } from 'antd';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Ribbon } from '../lib/ribbon/ribbon.tsx';
import { RibbonMenu } from '../lib/ribbon/menus.tsx';
import { DesignerContext } from '../lib/store.ts';
import type { DesignerApi, RibbonMenuState } from '../lib/designer-api.ts';
import type { IDesignerConfig, ICommand } from '../lib/types.ts';
import { englishResources } from '../lib/resources.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const commands: Record<string, ICommand> = {
  copy: { commandName: 'copy', title: 'Copy', text: 'Copy' },
  paste: { commandName: 'paste', title: 'Paste', text: 'Paste' },
  customMenu: {
    commandName: 'customMenu',
    title: 'Actions',
    type: 'dropdown',
    subCommands: ['copy'],
  },
};

function fixture(host: HTMLElement) {
  const listeners = new Set<() => void>();
  let version = 0;
  const config: IDesignerConfig = {
    ribbon: {
      ribbonHeight: 142,
      panels: [
        {
          id: 'home',
          text: 'Home',
          buttonGroups: [
            {
              label: 'Custom',
              commandGroup: { children: ['copy', 'customMenu'] },
            },
          ],
        },
        {
          id: 'insert',
          text: 'Insert',
          buttonGroups: [
            { label: 'Custom', commandGroup: { children: ['paste'] } },
          ],
        },
        {
          id: 'pivotTableAnalyze',
          text: 'PivotTable Analyze',
          contextual: true,
          buttonGroups: [],
        },
        {
          id: 'pivotTableDesign',
          text: 'Design',
          contextual: true,
          buttonGroups: [],
        },
      ],
    },
  };
  const state = {
    host,
    config,
    resources: englishResources,
    activeTab: 'home',
    collapsed: false,
    fileMenuOpen: false,
    pivotActive: false,
    openMenu: null as RibbonMenuState | null,
    _menuOwner: null as HTMLElement | null,
    _menuToggleClosedByPress: false,
    getConfig: () => config,
    getCommand: (name: string) => commands[name],
    getCommandState: () => ({}),
    executeCommand: vi.fn(),
    hasActivePivot: (): boolean => state.pivotActive,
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
  return state;
}

describe('Ant Design ribbon shell', () => {
  let host: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;
  let designer: ReturnType<typeof fixture>;
  const tab = (label: string): HTMLElement =>
    [...host.querySelectorAll<HTMLElement>('[role="tab"]')].find(
      (node) =>
        [...node.childNodes]
          .filter((child) => child.nodeType === Node.TEXT_NODE)
          .map((child) => child.textContent)
          .join('') === label,
    )!;
  const button = (label: string): HTMLButtonElement =>
    host.querySelector(`button[aria-label="${label}"]`)!;
  const popup = (command: string, nonce = 1): RibbonMenuState => ({
    command,
    nonce,
    level: 0,
    anchor: new DOMRect(20, 70, 30, 20),
  });

  beforeEach(() => {
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
    designer = fixture(host);
    // The fixture implements the designer state needed by the ribbon, groups and popups.
    const value = designer as unknown as DesignerApi;
    act(() =>
      root.render(
        React.createElement(
          ConfigProvider,
          { theme: { token: { colorBgElevated: '#123456' } } },
          React.createElement(
            DesignerContext.Provider,
            { value },
            React.createElement(
              React.Fragment,
              null,
              React.createElement(Ribbon),
              React.createElement(RibbonMenu),
            ),
          ),
        ),
      ),
    );
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  it('renders named tabs and native File/Collapse buttons and switches the active group', () => {
    expect(tab('Home').getAttribute('aria-selected')).toBe('true');
    expect(tab('Insert').getAttribute('aria-selected')).toBe('false');
    expect(button('File').dataset.command).toBe('fileMenuButton');
    expect(button('Collapse the Ribbon')).toBeTruthy();
    expect(button('Copy')).toBeTruthy();
    act(() => tab('Insert').click());
    expect(designer.activeTab).toBe('insert');
    expect(tab('Insert').getAttribute('aria-selected')).toBe('true');
    expect(button('Copy')).toBeNull();
    act(() => button('Paste').click());
    expect(designer.executeCommand).toHaveBeenCalledWith('paste', 'paste');
  });

  it('collapses the panel and reopens even when the selected tab is clicked again', () => {
    act(() => {
      designer.openMenu = popup('customMenu');
      designer.invalidate();
    });
    act(() => button('Collapse the Ribbon').click());
    expect(designer.collapsed).toBe(true);
    expect(designer.openMenu).toBeNull();
    expect(button('Copy')).toBeNull();
    expect(tab('Home').getAttribute('aria-selected')).toBe('true');
    act(() => tab('Home').click());
    expect(designer.collapsed).toBe(false);
    expect(button('Copy')).toBeTruthy();
  });

  it('opens File, dismissing the current popup without changing the selected tab', () => {
    act(() => {
      designer.openMenu = popup('customMenu');
      designer.invalidate();
    });
    act(() => button('File').click());
    expect(designer.fileMenuOpen).toBe(true);
    expect(designer.openMenu).toBeNull();
    expect(designer.activeTab).toBe('home');
  });

  it('shows pivot tabs without automatic activation and returns to Home when the active pivot disappears', () => {
    expect(tab('PivotTable Analyze')).toBeUndefined();
    act(() => {
      designer.pivotActive = true;
      designer.invalidate();
    });
    expect(designer.activeTab).toBe('home');
    expect(tab('PivotTable Analyze').getAttribute('aria-selected')).toBe(
      'false',
    );
    act(() => tab('PivotTable Analyze').click());
    expect(designer.activeTab).toBe('pivotTableAnalyze');
    expect(tab('PivotTable Analyze').getAttribute('aria-selected')).toBe(
      'true',
    );
    act(() => {
      designer.pivotActive = false;
      designer.invalidate();
    });
    expect(designer.activeTab).toBe('home');
    expect(tab('Home').getAttribute('aria-selected')).toBe('true');
  });

  it('keeps parent and child popup surfaces, inherits the theme and dismisses on Escape', () => {
    act(() => {
      designer.openMenu = {
        ...popup('customMenu', 2),
        parent: popup('group:home:Custom'),
      };
      designer.invalidate();
    });
    const surfaces = [
      ...host.querySelectorAll<HTMLElement>('.gc-designer-ribbon-dropdown'),
    ];
    expect(surfaces).toHaveLength(2);
    expect(
      surfaces.every(
        (surface) => surface.style.background === 'rgb(18, 52, 86)',
      ),
    ).toBe(true);
    act(() =>
      surfaces[0]!.dispatchEvent(
        new MouseEvent('pointerdown', { bubbles: true }),
      ),
    );
    expect(designer.openMenu?.command).toBe('customMenu');
    act(() =>
      surfaces[1]!.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
      ),
    );
    expect(designer.openMenu).toBeNull();
    expect(host.querySelector('.gc-designer-ribbon-dropdown')).toBeNull();
  });

  it('retains the Toolbar mode and tab keyboard activation', () => {
    act(() => {
      designer.config.ribbon = {
        ribbonHeight: 70,
        panels: [
          { id: 'home', text: 'Home', buttonGroups: [] },
          { id: 'insert', text: 'Insert', buttonGroups: [] },
        ],
      };
      designer.invalidate();
    });
    expect(
      host.querySelector('[role="toolbar"]')?.getAttribute('data-ribbon-mode'),
    ).toBe('Toolbar');
    const insert = tab('Insert');
    act(() => insert.focus());
    act(() =>
      insert.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Enter',
          code: 'Enter',
          bubbles: true,
        }),
      ),
    );
    expect(designer.activeTab).toBe('insert');
    expect(tab('Insert').getAttribute('aria-selected')).toBe('true');
  });
});
