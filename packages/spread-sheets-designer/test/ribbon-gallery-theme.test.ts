// @vitest-environment jsdom
import { ConfigProvider, theme, type ThemeConfig } from 'antd';
import { act, createElement, Fragment, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DesignerContext } from '../lib/store.ts';
import type { DesignerApi } from '../lib/designer-api.ts';
import { englishResources } from '../lib/resources.ts';
import { ChartPreviewGallery } from '../lib/ribbon/chart-controls/ChartPreviewGallery.tsx';
import { chartPreviewGalleries } from '../lib/ribbon/chart-controls/chart-preview-specs.ts';
import { ListDropdownMenu } from '../lib/ribbon/menu-controls/ListDropdownMenu.tsx';
import { StyleGalleryAction } from '../lib/ribbon/style-controls/StyleGalleryAction.tsx';
import { FunctionCategoryGlyph } from '../lib/ribbon/function-controls/FunctionCategoryGlyph.tsx';
import { PivotTileContextMenu } from '../lib/ribbon/theme-controls/PivotTileContextMenu.tsx';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const light: ThemeConfig = {
  token: {
    fontSize: 18,
    colorPrimary: '#123456',
    colorBgElevated: '#f1f2f3',
    colorBorderSecondary: '#345678',
    paddingXS: 14,
    paddingXXS: 6,
    borderRadiusLG: 12,
  },
};
const dark: ThemeConfig = {
  algorithm: theme.darkAlgorithm,
  token: {
    fontSize: 22,
    colorPrimary: '#abcdef',
    colorBgElevated: '#313233',
    colorBorderSecondary: '#789abc',
    paddingXS: 9,
    paddingXXS: 3,
    borderRadiusLG: 7,
  },
};

function fixture() {
  return {
    resources: englishResources,
    getCommand: () => ({
      dropdownList: [
        { value: 'sample', text: 'Sample', iconClass: 'context-check-green' },
      ],
    }),
    getCommandState: () => ({}),
    executeCommand: vi.fn(),
    invalidate: vi.fn(),
    openMenu: { command: 'sample' },
  };
}

describe('ribbon gallery chrome follows the consumer theme', () => {
  let host: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;
  let designer: ReturnType<typeof fixture>;

  beforeEach(() => {
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
    designer = fixture();
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  const render = (consumerTheme: ThemeConfig, content: ReactNode) =>
    act(() =>
      root.render(
        createElement(
          ConfigProvider,
          { theme: consumerTheme },
          // The fixture implements the subset consumed by the galleries and menus.
          createElement(
            DesignerContext.Provider,
            { value: designer as unknown as DesignerApi },
            content,
          ),
        ),
      ),
    );

  it('retokens gallery group spacing and tile padding without repainting preset art or changing dispatch', () => {
    const command = Object.keys(chartPreviewGalleries)[0];
    const content = createElement(ChartPreviewGallery, { command });
    render(light, content);
    const group = host.querySelector<HTMLElement>('[role="group"]')!;
    const tile = group.querySelector<HTMLButtonElement>(
      'button[role="menuitem"]',
    )!;
    const preview = tile.querySelector('svg')!.innerHTML;
    const check = (consumerTheme: ThemeConfig) => {
      const token = theme.getDesignToken(consumerTheme);
      expect(group.style.gap).toBe(`${token.paddingXS}px`);
      expect(tile.style.padding).toBe(`${token.paddingXXS}px`);
      expect(tile.querySelector('svg')!.innerHTML).toBe(preview);
    };
    check(light);
    render(dark, content);
    expect(host.querySelector('[role="group"]')).toBe(group);
    check(dark);
    act(() => tile.click());
    const name = chartPreviewGalleries[command].sections[0].items[0];
    expect(designer.executeCommand).toHaveBeenCalledExactlyOnceWith(name, name);
  });

  it('updates menu and gallery action icon dimensions and category glyph colors', () => {
    const action = vi.fn();
    const content = createElement(
      Fragment,
      null,
      createElement(ListDropdownMenu, { command: 'sample' }),
      createElement(StyleGalleryAction, {
        label: 'New style',
        icon: 'context-check-green',
        action,
      }),
      createElement(FunctionCategoryGlyph, { category: 'Information' }),
    );
    const check = (consumerTheme: ThemeConfig) => {
      const token = theme.getDesignToken(consumerTheme);
      const menuIcon = host.querySelector(
        '[role="menuitem"][aria-label="Sample"] svg',
      )!;
      const actionIcon = host.querySelector(
        'button[aria-label="New style"] svg',
      )!;
      for (const icon of [menuIcon, actionIcon])
        expect(icon.getAttribute('width')).toBe(String(token.fontSizeLG));
      const glyph = host.querySelector('svg[viewBox="0 0 18 18"]')!;
      expect(glyph.getAttribute('width')).toBe(String(token.fontSizeLG));
      expect(glyph.querySelector('circle')?.getAttribute('fill')).toBe(
        token.colorPrimaryBg,
      );
      expect(glyph.querySelector('circle')?.getAttribute('stroke')).toBe(
        token.colorPrimary,
      );
    };
    render(light, content);
    check(light);
    render(dark, content);
    check(dark);
    act(() =>
      host
        .querySelector<HTMLButtonElement>('button[aria-label="New style"]')!
        .click(),
    );
    expect(action).toHaveBeenCalledOnce();
    expect(designer.openMenu).toBeNull();
  });

  it('retokens the nested pivot style context surface at the same anchor and preserves the selected preset', () => {
    const onPick = vi.fn();
    const onClose = vi.fn();
    const content = createElement(PivotTileContextMenu, {
      target: { name: 'Light1', builtIn: true, x: 24, y: 36 },
      onPick,
      onClose,
    });
    render(light, content);
    const surface =
      host.querySelector<HTMLElement>('[role="menu"]')!.parentElement!;
    const check = (consumerTheme: ThemeConfig) => {
      const token = theme.getDesignToken(consumerTheme);
      expect(surface.style.borderRadius).toBe(`${token.borderRadiusLG}px`);
      expect(surface.style.padding).toBe(`${token.paddingXXS}px`);
      expect(surface.style.left).toBe('24px');
      expect(surface.style.top).toBe('36px');
    };
    check(light);
    render(dark, content);
    expect(host.querySelector('[role="menu"]')!.parentElement).toBe(surface);
    check(dark);
    act(() =>
      [...surface.querySelectorAll<HTMLElement>('[role="menuitem"]')]
        .find((item) => item.textContent === 'Apply')!
        .click(),
    );
    expect(onPick).toHaveBeenCalledExactlyOnceWith('Light1');
    expect(onClose).toHaveBeenCalledOnce();
  });
});
