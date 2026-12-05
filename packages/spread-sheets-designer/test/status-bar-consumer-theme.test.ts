// @vitest-environment jsdom
import { ConfigProvider, theme, type ThemeConfig } from 'antd';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { DesignerContext } from '../lib/store.ts';
import type { DesignerApi } from '../lib/designer-api.ts';
import { StatusBar } from '../lib/status-bar.tsx';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const light: ThemeConfig = {
  token: {
    fontFamily: 'serif',
    fontSize: 18,
    colorBgContainer: '#f1f2f3',
    colorText: '#234567',
    colorBorderSecondary: '#345678',
    paddingXS: 12,
  },
};
const dark: ThemeConfig = {
  algorithm: theme.darkAlgorithm,
  token: {
    fontFamily: 'monospace',
    fontSize: 16,
    colorBgContainer: '#303132',
    colorText: '#eeeeee',
    colorBorderSecondary: '#778899',
    paddingXS: 8,
  },
};

it('updates status bar tokens in place and preserves zoom and menu preferences', () => {
  const host = document.createElement('div');
  host.className = 'gc-designer-container';
  host.style.setProperty('--designer-font', 'sans-serif');
  document.body.append(host);
  const root = createRoot(host);
  const workbook = new GC.Spread.Sheets.Workbook();
  workbook.setSheetCount(1);
  let version = 0;
  const listeners = new Set<() => void>();
  const designer = {
    resources: {},
    getWorkbook: () => workbook,
    getVersion: () => version,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    invalidate: () => {
      version++;
      listeners.forEach((listener) => listener());
    },
  };
  const render = (consumerTheme: ThemeConfig) =>
    act(() =>
      root.render(
        createElement(
          ConfigProvider,
          { theme: consumerTheme },
          // The fixture supplies the workbook and the status bar's subscription contract.
          createElement(
            DesignerContext.Provider,
            { value: designer as unknown as DesignerApi },
            createElement(StatusBar),
          ),
        ),
      ),
    );
  try {
    render(light);
    const bar = host.querySelector<HTMLElement>('.gc-statusbar')!;
    const zoomValue = host.querySelector<HTMLElement>(
      '.gc-statusbar-zoom-value',
    )!;
    const zoomLabel = zoomValue.querySelector<HTMLElement>(
      '.gc-statusbar-zoom-panel',
    )!;
    const check = (consumerTheme: ThemeConfig) => {
      const token = theme.getDesignToken(consumerTheme);
      expect(bar.style.getPropertyValue('--designer-font')).toBe(
        token.fontFamily,
      );
      expect(bar.style.fontFamily).toBe(token.fontFamily);
      expect(bar.style.fontSize).toBe(`${token.fontSize}px`);
      expect(bar.style.lineHeight).toBe(String(token.lineHeight));
      expect(bar.style.paddingInline).toBe(`${token.paddingXS}px`);
      expect(bar.style.minHeight).toBe(`${token.controlHeightSM}px`);
      const expectedStyle = document.createElement('div').style;
      expectedStyle.color = token.colorText;
      expectedStyle.background = token.colorBgContainer;
      expectedStyle.borderTop = `1px solid ${token.colorBorderSecondary}`;
      expect(bar.style.color).toBe(expectedStyle.color);
      expect(bar.style.background).toBe(expectedStyle.background);
      expect(bar.style.borderTop).toBe(expectedStyle.borderTop);
    };
    check(light);
    act(() =>
      host
        .querySelector<HTMLButtonElement>('button[aria-label="Zoom In"]')!
        .click(),
    );
    expect(zoomLabel.textContent).toBe('110%');
    act(() =>
      bar.dispatchEvent(
        new MouseEvent('contextmenu', { bubbles: true, cancelable: true }),
      ),
    );
    const zoomOption = document.body.querySelector<HTMLElement>(
      '[role="menuitem"][aria-label="Zoom"]',
    )!;
    act(() => zoomOption.click());
    expect(zoomValue.classList.contains('gc-statusbar-off')).toBe(true);
    render(dark);
    expect(host.querySelector('.gc-statusbar')).toBe(bar);
    check(dark);
    expect(host.querySelector('.gc-statusbar-zoom-value')).toBe(zoomValue);
    expect(zoomValue.classList.contains('gc-statusbar-off')).toBe(true);
    expect(zoomLabel.textContent).toBe('110%');
    act(() =>
      host
        .querySelector<HTMLButtonElement>('button[aria-label="Zoom In"]')!
        .click(),
    );
    expect(workbook.getActiveSheet().zoom()).toBe(1.2);
    expect(zoomLabel.textContent).toBe('120%');
  } finally {
    act(() => root.unmount());
    workbook.destroy();
    host.remove();
  }
});
