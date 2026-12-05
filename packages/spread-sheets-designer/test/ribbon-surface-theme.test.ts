// @vitest-environment jsdom
import { ConfigProvider, theme, type ThemeConfig } from 'antd';
import { act, createElement, Fragment } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Ribbon } from '../lib/ribbon/ribbon.tsx';
import { RibbonMenu } from '../lib/ribbon/menus.tsx';
import { DesignerContext } from '../lib/store.ts';
import type { DesignerApi, RibbonMenuState } from '../lib/designer-api.ts';
import type { IDesignerConfig, ICommand } from '../lib/types.ts';
import { englishResources } from '../lib/resources.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const light: ThemeConfig = {
  token: {
    fontFamily: 'serif',
    fontSize: 18,
    colorBorderSecondary: '#345678',
    colorBgElevated: '#f1f2f3',
    borderRadiusLG: 11,
    paddingXXS: 6,
    paddingXS: 12,
  },
};
const dark: ThemeConfig = {
  algorithm: theme.darkAlgorithm,
  token: {
    fontFamily: 'monospace',
    fontSize: 16,
    colorBorderSecondary: '#778899',
    colorBgElevated: '#303132',
    borderRadiusLG: 7,
    paddingXXS: 3,
    paddingXS: 8,
  },
};

function fixture(host: HTMLElement, ribbonHeight: number) {
  const commands: Record<string, ICommand> = {
    copy: { commandName: 'copy', text: 'Copy', title: 'Copy' },
    fontFamily: {
      commandName: 'fontFamily',
      type: 'comboBox',
      title: 'Font Family',
    },
  };
  const config: IDesignerConfig = {
    ribbon: {
      ribbonHeight,
      panels: [
        {
          id: 'home',
          text: 'Home',
          buttonGroups: [
            {
              label: 'Custom',
              commandGroup: { children: ['copy', 'separator', 'fontFamily'] },
            },
          ],
        },
      ],
    },
  };
  const menu: RibbonMenuState = {
    command: 'group:home:Custom',
    nonce: 1,
    level: 0,
    anchor: new DOMRect(20, 70, 30, 20),
  };
  return {
    host,
    config,
    resources: englishResources,
    activeTab: 'home',
    collapsed: false,
    getConfig: () => config,
    getCommand: (name: string) => commands[name],
    getCommandState: (name: string) =>
      name === 'fontFamily' ? { value: 'Calibri' } : {},
    subscribe: () => () => undefined,
    getVersion: () => 0,
    invalidate: vi.fn(),
    executeCommand: vi.fn(),
    openMenu: menu,
    hasActivePivot: () => false,
  };
}

describe('ribbon chrome inherits consumer tokens', () => {
  let host: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;
  beforeEach(() => {
    host = document.createElement('div');
    host.className = 'gc-designer-container';
    host.style.setProperty('--designer-font', 'sans-serif');
    host.style.setProperty('--sjs-color-stroke', '#ffffff');
    document.body.append(host);
    root = createRoot(host);
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });
  const render = (
    consumerTheme: ThemeConfig,
    designer: ReturnType<typeof fixture>,
  ) =>
    act(() =>
      root.render(
        createElement(
          ConfigProvider,
          { theme: consumerTheme },
          // The fixture implements the subset consumed by the ribbon and group popup.
          createElement(
            DesignerContext.Provider,
            { value: designer as unknown as DesignerApi },
            createElement(
              Fragment,
              null,
              createElement(Ribbon),
              createElement(RibbonMenu),
            ),
          ),
        ),
      ),
    );

  it.each([142, 70])(
    'retokens the ribbon and group popup at height %i without changing command state',
    (height) => {
      const designer = fixture(host, height);
      render(light, designer);
      const ribbon = host.querySelector<HTMLElement>('[role=toolbar]')!;
      const popup = host.querySelector<HTMLElement>(
        '.gc-designer-ribbon-dropdown',
      )!;
      const group = popup.querySelector<HTMLElement>(
        '.gc-designer-group-dropdown',
      )!;
      const check = (consumerTheme: ThemeConfig) => {
        const token = theme.getDesignToken(consumerTheme);
        for (const surface of [ribbon, popup]) {
          expect(surface.style.getPropertyValue('--designer-font')).toBe(
            token.fontFamily,
          );
          expect(surface.style.getPropertyValue('--sjs-color-stroke')).toBe(
            token.colorBorderSecondary,
          );
          expect(surface.style.fontSize).toBe(`${token.fontSize}px`);
        }
        expect(ribbon.style.padding).toBe(
          `${token.paddingXXS}px ${token.paddingXS}px`,
        );
        expect(group.style.padding).toBe(`${token.paddingXXS}px`);
        expect(popup.style.borderRadius).toBe(`${token.borderRadiusLG}px`);
      };
      check(light);
      render(dark, designer);
      expect(host.querySelector('[role=toolbar]')).toBe(ribbon);
      expect(host.querySelector('.gc-designer-ribbon-dropdown')).toBe(popup);
      check(dark);
      expect(ribbon.getAttribute('data-ribbon-mode')).toBe(
        height === 142 ? 'Classic' : 'Toolbar',
      );
      expect(
        popup.querySelector<HTMLInputElement>('input[aria-label="Font Family"]')
          ?.value,
      ).toBe('Calibri');
      act(() =>
        popup
          .querySelector<HTMLButtonElement>('button[aria-label="Copy"]')!
          .click(),
      );
      expect(designer.executeCommand).toHaveBeenCalledWith('copy', 'copy');
      expect(designer.activeTab).toBe('home');
      expect(designer.openMenu.command).toBe('group:home:Custom');
    },
  );
});
