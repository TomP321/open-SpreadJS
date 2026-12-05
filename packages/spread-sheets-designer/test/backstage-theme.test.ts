// @vitest-environment jsdom
import { ConfigProvider, theme, type ThemeConfig } from 'antd';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { Backstage } from '../lib/backstage.tsx';
import { DesignerContext } from '../lib/store.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value: () => null,
  configurable: true,
});

const lightTheme: ThemeConfig = {
  token: {
    colorBgContainer: '#f1f2f3',
    colorText: '#123456',
    colorBorderSecondary: '#345678',
    colorFillAlter: '#aabbcc',
    fontFamily: 'serif',
    fontSize: 18,
    paddingSM: 13,
    paddingLG: 27,
    paddingXS: 10,
    controlHeightSM: 28,
  },
};
const darkTheme: ThemeConfig = {
  algorithm: theme.darkAlgorithm,
  token: {
    colorBgContainer: '#202122',
    colorText: '#bcdabc',
    colorBorderSecondary: '#56789a',
    colorFillAlter: '#303132',
    fontFamily: 'monospace',
    fontSize: 16,
    paddingSM: 9,
    paddingLG: 19,
    paddingXS: 7,
    controlHeightSM: 24,
  },
};

it('inherits live consumer tokens throughout the backstage without resetting file or print settings', async () => {
  const workbook = new GC.Spread.Sheets.Workbook();
  workbook.setSheetCount(1);
  const host = document.createElement('div');
  host.className = 'gc-designer-container';
  host.style.setProperty('--designer-font', 'sans-serif');
  document.body.append(host);
  const root = createRoot(host);
  const designer = {
    gc: GC,
    host,
    getWorkbook: () => workbook,
    resources: {},
    invalidate: () => undefined,
  };
  // The fixture supplies the subset of the Designer API used by the mounted pages.
  const render = (consumerTheme: ThemeConfig) =>
    act(() =>
      root.render(
        createElement(
          ConfigProvider,
          { theme: consumerTheme },
          createElement(
            DesignerContext.Provider,
            { value: designer as never },
            createElement(Backstage),
          ),
        ),
      ),
    );
  const find = (selector: string) => host.querySelector<HTMLElement>(selector)!;
  const page = (name: string) =>
    act(() => {
      const entry = [
        ...host.querySelectorAll<HTMLElement>('[role="menuitemradio"]'),
      ].find((item) => item.textContent?.trim() === name);
      expect(entry).toBeDefined();
      entry!.click();
    });

  try {
    render(lightTheme);
    const surface = find('.gc-designer-backstage');
    const navigation = find('.gc-designer-backstage-menu');
    const content = find('.gc-designer-backstage-content');
    expect(surface.style.background).toBe('rgb(241, 242, 243)');
    expect(surface.style.color).toBe('rgb(18, 52, 86)');
    expect(surface.style.getPropertyValue('--designer-font')).toBe('serif');
    expect(surface.style.fontSize).toBe('18px');
    expect(navigation.style.borderInlineEnd).toBe('1px solid #345678');
    expect(navigation.style.padding).toBe('13px');
    expect(content.style.padding).toBe('27px');
    // The New page shows a drawn template thumbnail; the first action icon is on the Open page.
    page('Open');
    expect(find('[data-icon="file-menu-sjs"]').getAttribute('width')).toBe(
      '28',
    );

    page('Save');
    const input = host.querySelector<HTMLInputElement>(
      'input[aria-label="saveFileName"]',
    )!;
    act(() => {
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value',
      )!.set!.call(input, 'My workbook');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => page('Print'));
    const preview = find('.gc-designer-backstage-preview');
    const area = find('.gc-designer-backstage-preview-area');
    expect(preview.style.background).toBe('rgb(170, 187, 204)');
    expect(area.style.padding).toBe('27px');
    expect(find('.gc-designer-backstage-setting').style.paddingBlock).toBe(
      '10px',
    );

    await act(async () => render(darkTheme));
    expect(find('.gc-designer-backstage')).toBe(surface);
    expect(find('.gc-designer-backstage-preview')).toBe(preview);
    expect(surface.style.background).toBe('rgb(32, 33, 34)');
    expect(surface.style.color).toBe('rgb(188, 218, 188)');
    expect(surface.style.getPropertyValue('--designer-font')).toBe('monospace');
    expect(surface.style.fontSize).toBe('16px');
    expect(navigation.style.borderInlineEnd).toBe('1px solid #56789a');
    expect(navigation.style.padding).toBe('9px');
    expect(content.style.padding).toBe('19px');
    expect(preview.style.background).toBe('rgb(48, 49, 50)');
    expect(area.style.padding).toBe('19px');
    expect(find('.gc-designer-backstage-setting').style.paddingBlock).toBe(
      '7px',
    );
    expect(find('[data-icon="file-menu-print"]').getAttribute('width')).toBe(
      '24',
    );
    expect(
      find('[role="menuitemradio"][aria-checked="true"]').textContent,
    ).toBe('Print');

    page('Save');
    expect(
      host.querySelector<HTMLInputElement>('input[aria-label="saveFileName"]')!
        .value,
    ).toBe('My workbook');
    expect(host.style.getPropertyValue('--designer-font')).toBe('sans-serif');
  } finally {
    act(() => root.unmount());
    host.remove();
    workbook.destroy();
  }
});
