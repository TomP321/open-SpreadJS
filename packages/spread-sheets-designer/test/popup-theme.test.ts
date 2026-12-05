// @vitest-environment jsdom
import { ConfigProvider, theme, type ThemeConfig } from 'antd';
import { act, createElement, type FC } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { CommandPalette } from '../lib/command-palette.tsx';
import { DesignerContextMenu } from '../lib/context-menu.tsx';
import { DesignerContext } from '../lib/store.ts';
import type { DesignerApi } from '../lib/designer-api.ts';
import { englishResources } from '../lib/resources.ts';
import { installDesignerMenuData } from '../lib/context-menu-registry.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value: () => null,
  configurable: true,
});

const lightTheme: ThemeConfig = {
  token: {
    colorBgElevated: '#f1f2f3',
    colorText: '#123456',
    fontFamily: 'serif',
    fontSize: 18,
    fontSizeLG: 23,
    borderRadiusLG: 11,
  },
};
const darkTheme: ThemeConfig = {
  algorithm: theme.darkAlgorithm,
  token: {
    colorBgElevated: '#202122',
    colorText: '#bcdabc',
    fontFamily: 'monospace',
    fontSize: 16,
    fontSizeLG: 19,
    borderRadiusLG: 7,
  },
};

function mountPopup(
  component: FC,
  designer: object,
  host = document.createElement('div'),
) {
  host.className = 'gc-designer-container';
  host.style.setProperty('--designer-font', 'sans-serif');
  document.body.append(host);
  const root = createRoot(host);
  // These fixtures supply the Designer API subset required by the mounted popup.
  const render = (consumerTheme: ThemeConfig) =>
    act(() =>
      root.render(
        createElement(
          ConfigProvider,
          { theme: consumerTheme },
          createElement(
            DesignerContext.Provider,
            { value: designer as DesignerApi },
            createElement(component),
          ),
        ),
      ),
    );
  const find = (selector: string) => host.querySelector<HTMLElement>(selector)!;
  return {
    host,
    render,
    find,
    cleanup: () => {
      act(() => root.unmount());
      host.remove();
    },
  };
}

function expectSurface(surface: HTMLElement, dark: boolean): void {
  expect(surface.style.background).toBe(
    dark ? 'rgb(32, 33, 34)' : 'rgb(241, 242, 243)',
  );
  expect(surface.style.color).toBe(
    dark ? 'rgb(188, 218, 188)' : 'rgb(18, 52, 86)',
  );
  expect(surface.style.getPropertyValue('--designer-font')).toBe(
    dark ? 'monospace' : 'serif',
  );
  expect(surface.style.fontSize).toBe(dark ? '16px' : '18px');
  expect(surface.style.borderRadius).toBe(dark ? '7px' : '11px');
}

const stableStore = {
  resources: englishResources,
  subscribe: () => () => undefined,
  getVersion: () => 0,
  invalidate: () => undefined,
};

it('updates search and result styling without resetting the command palette query or highlight', () => {
  const designer = {
    ...stableStore,
    recentCommands: ['copy'],
    searchCommands: () => [
      { name: 'copy', title: 'Copy', iconClass: 'ribbon-button-copy' },
    ],
    executeSpecial: vi.fn(),
    executeCommand: vi.fn(),
  };
  const { host, render, find, cleanup } = mountPopup(CommandPalette, designer);
  try {
    render(lightTheme);
    const surface = find('.gc-command-palette');
    const search = host.querySelector<HTMLInputElement>('input')!;
    expectSurface(surface, false);
    expect(find('.ant-input-prefix svg').getAttribute('width')).toBe('23');
    expect(find('[role="option"] [data-icon]').getAttribute('width')).toBe(
      '23',
    );
    act(() => {
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )!.set!.call(search, 'copy');
      search.dispatchEvent(new Event('input', { bubbles: true }));
      search.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
      );
    });
    const selected = find('[role="option"][aria-selected="true"]').getAttribute(
      'aria-label',
    );
    expect(selected).toBe('Find With "copy"');
    render(darkTheme);
    expect(find('.gc-command-palette')).toBe(surface);
    expectSurface(surface, true);
    expect(find('.ant-input-prefix svg').getAttribute('width')).toBe('19');
    expect(find('[role="option"] [data-icon]').getAttribute('width')).toBe(
      '19',
    );
    expect(search.value).toBe('copy');
    expect(
      find('[role="option"][aria-selected="true"]').getAttribute('aria-label'),
    ).toBe(selected);
    expect(document.activeElement).toBe(search);
    expect(host.style.getPropertyValue('--designer-font')).toBe('sans-serif');
  } finally {
    cleanup();
  }
});

it('updates the contextual menu styling while preserving keyboard selection and the clicked sheet', () => {
  const workbook = new GC.Spread.Sheets.Workbook();
  workbook.setSheetCount(2);
  // Same menu registry installation as the Designer constructor.
  installDesignerMenuData(
    workbook.contextMenu as unknown as Parameters<
      typeof installDesignerMenuData
    >[0],
  );
  const host = document.createElement('div');
  const designer = {
    ...stableStore,
    host,
    sheetHost: host,
    getWorkbook: () => workbook,
    contextMenu: { kind: 'tab', row: 0, col: 0, x: 50, y: 50, tabIndex: 1 },
    workbookStructureProtected: false,
  };
  const { render, find, cleanup } = mountPopup(
    DesignerContextMenu,
    designer,
    host,
  );
  const key = (name: string) =>
    act(() => {
      document.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: name,
          bubbles: true,
          cancelable: true,
        }),
      );
    });
  try {
    render(lightTheme);
    const surface = find('.os-context-surface');
    expectSurface(surface, false);
    expect(
      find('[role="menuitem"][aria-label="Delete"] svg').getAttribute('width'),
    ).toBe('23');
    key('End');
    key('ArrowUp');
    const selected = find('.ant-menu-item-selected');
    expect(selected.getAttribute('aria-label')).toBe('Hide');
    render(darkTheme);
    expect(find('.os-context-surface')).toBe(surface);
    expectSurface(surface, true);
    expect(
      find('[role="menuitem"][aria-label="Delete"] svg').getAttribute('width'),
    ).toBe('19');
    expect(find('.ant-menu-item-selected').getAttribute('aria-label')).toBe(
      'Hide',
    );
    key('Enter');
    expect(workbook.getSheet(1).visible()).toBe(0);
    expect(workbook.getSheet(0).visible()).toBe(1);
    expect(designer.contextMenu).toBeNull();
  } finally {
    cleanup();
    workbook.destroy();
  }
});
