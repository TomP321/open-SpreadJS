// @vitest-environment jsdom
import { ConfigProvider, theme, type ThemeConfig } from 'antd';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DesignerShellSurface } from '../lib/DesignerShellSurface.tsx';
import { DesignerContext } from '../lib/store.ts';
import type { DesignerApi } from '../lib/designer-api.ts';
import { SheetArea } from '../lib/sheet-area.tsx';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

describe('Designer shell consumer theme', () => {
  let host: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;

  beforeEach(() => {
    host = document.createElement('div');
    host.className = 'gc-designer-container';
    document.body.append(host);
    root = createRoot(host);
  });

  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  it('updates typography and both surfaces without recreating the workbook host or stealing focus', () => {
    const sheetHost = document.createElement('div');
    const editor = document.createElement('input');
    editor.value = 'Workbook data';
    sheetHost.append(editor);
    // SheetArea only reads sheetHost during mounting/rendering; no workbook events are dispatched in this fixture.
    const designer = { sheetHost } as unknown as DesignerApi;
    host.style.setProperty('--sjs-color-background', '#ffffff');
    host.dataset.theme = 'light';

    const render = (consumerTheme: ThemeConfig) =>
      act(() => {
        root.render(
          createElement(
            ConfigProvider,
            { theme: consumerTheme },
            createElement(
              DesignerContext.Provider,
              { value: designer },
              createElement(
                DesignerShellSurface,
                null,
                createElement(SheetArea),
              ),
            ),
          ),
        );
      });

    render({
      token: {
        fontFamily: 'serif',
        fontSize: 18,
        colorBgLayout: '#efefef',
        colorBgContainer: '#fafafa',
      },
    });
    const shell = host.querySelector<HTMLElement>('[role="main"]')!;
    const sheetArea = host.querySelector<HTMLElement>(
      '.gc-designer-sheet-area',
    )!;
    expect(shell.style.getPropertyValue('--designer-font')).toBe('serif');
    expect(shell.style.getPropertyValue('--designer-font-size')).toBe('18px');
    expect(shell.style.fontFamily).toBe('serif');
    expect(shell.style.fontSize).toBe('18px');
    expect(shell.style.backgroundColor).toBe('rgb(239, 239, 239)');
    expect(sheetArea.style.backgroundColor).toBe('rgb(250, 250, 250)');
    expect(sheetArea.firstElementChild).toBe(sheetHost);
    editor.focus();

    render({
      algorithm: theme.darkAlgorithm,
      token: {
        fontFamily: 'monospace',
        fontSize: 21,
        colorBgLayout: '#202020',
        colorBgContainer: '#303030',
        colorText: '#eeeeee',
      },
    });
    expect(host.querySelector('[role="main"]')).toBe(shell);
    expect(host.querySelector('.gc-designer-sheet-area')).toBe(sheetArea);
    expect(shell.style.getPropertyValue('--designer-font')).toBe('monospace');
    expect(shell.style.getPropertyValue('--designer-font-size')).toBe('21px');
    expect(shell.style.fontSize).toBe('21px');
    expect(shell.style.color).toBe('rgb(238, 238, 238)');
    expect(shell.style.backgroundColor).toBe('rgb(32, 32, 32)');
    expect(sheetArea.style.backgroundColor).toBe('rgb(48, 48, 48)');
    expect(sheetArea.firstElementChild).toBe(sheetHost);
    expect(editor.value).toBe('Workbook data');
    expect(document.activeElement).toBe(editor);
    expect(host.style.getPropertyValue('--sjs-color-background')).toBe(
      '#ffffff',
    );
    expect(host.dataset.theme).toBe('light');
  });
});
