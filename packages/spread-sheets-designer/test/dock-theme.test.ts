// @vitest-environment jsdom
import { ConfigProvider, theme, type ThemeConfig } from 'antd';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { DesignerContext } from '../lib/store.ts';
import { DockStack } from '../lib/dock-stack.tsx';
import { PanelFrame } from '../lib/panel-frame.tsx';
import { englishResources } from '../lib/resources.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true, GC });
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value: () => null,
  configurable: true,
});

const customTheme: ThemeConfig = {
  token: {
    colorBgContainer: '#f1f2f3',
    colorBorderSecondary: '#112233',
    colorText: '#234567',
    fontFamily: 'serif',
    fontSize: 18,
    fontSizeLG: 22,
    paddingSM: 19,
  },
};
const darkTheme: ThemeConfig = {
  algorithm: theme.darkAlgorithm,
  token: {
    colorBgContainer: '#202122',
    colorBorderSecondary: '#556677',
    colorText: '#bcdabc',
    fontFamily: 'monospace',
    fontSize: 16,
    fontSizeLG: 20,
    paddingSM: 13,
  },
};

describe('dock inherits consumer theme', () => {
  let workbook: GC.Spread.Sheets.Workbook;
  let host: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;

  beforeEach(() => {
    workbook = new GC.Spread.Sheets.Workbook();
    workbook.setSheetCount(1);
    host = document.createElement('div');
    host.className = 'gc-designer-container';
    host.style.setProperty('--designer-font', 'sans-serif');
    document.body.append(host);
    root = createRoot(host);
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
    workbook.destroy();
  });

  it.each(['selection', 'threaded'])(
    'themes the %s pane and rail without remounting the pane',
    (pane) => {
      const designer = {
        getWorkbook: () => workbook,
        subscribe: () => () => undefined,
        getVersion: () => 0,
        resources: englishResources,
        _dockPanes: ['selection', 'threaded'],
        _dockActive: pane,
        pivotFieldListMounted: false,
      };
      // Only the Designer API accessed by the mounted dock is needed in this fixture.
      const render = (consumerTheme: ThemeConfig) =>
        act(() =>
          root.render(
            createElement(
              ConfigProvider,
              { theme: consumerTheme },
              createElement(
                DesignerContext.Provider,
                { value: designer as never },
                createElement(DockStack),
              ),
            ),
          ),
        );
      const find = (selector: string) =>
        host.querySelector<HTMLElement>(selector)!;

      render(customTheme);
      const surface = find('.gc-designer-dock-panel');
      const rail = find('.gc-designer-dv-stack-tab-container');
      const side = find(
        pane === 'selection'
          ? '.gc-designer-selection-side-panel'
          : '.gc-designer-threaded-comment-side-panel',
      );
      expect(surface.style.background).toBe('rgb(241, 242, 243)');
      expect(surface.style.color).toBe('rgb(35, 69, 103)');
      expect(surface.style.borderInlineStart).toBe('1px solid #112233');
      expect(rail.style.background).toBe(surface.style.background);
      expect(side.style.padding).toBe('19px');
      expect(
        find('.gc-designer-panel-title .gc-designer-text').style.fontSize,
      ).toBe('22px');
      expect(
        find('.gc-designer-dv-stack-container').style.getPropertyValue(
          '--designer-font',
        ),
      ).toBe('serif');

      render(darkTheme);
      expect(find('.gc-designer-dock-panel')).toBe(surface);
      expect(surface.style.background).toBe('rgb(32, 33, 34)');
      expect(surface.style.color).toBe('rgb(188, 218, 188)');
      expect(rail.style.background).toBe(surface.style.background);
      expect(surface.style.fontSize).toBe('16px');
      expect(side.style.padding).toBe('13px');
      expect(
        find('.gc-designer-panel-title .gc-designer-text').style.fontSize,
      ).toBe('20px');
      expect(host.style.getPropertyValue('--designer-font')).toBe('sans-serif');
    },
  );

  it('keeps the imperative pivot host mounted when the shared frame is hidden', () => {
    const render = (consumerTheme: ThemeConfig, hidden: boolean) =>
      act(() =>
        root.render(
          createElement(
            ConfigProvider,
            { theme: consumerTheme },
            createElement(PanelFrame, {
              pane: 'gc-designer-pivot-table-panel',
              closeLabel: 'Close',
              onClose: () => undefined,
              style: hidden ? { display: 'none' } : undefined,
              children: createElement('div', {
                className: 'gc-designer-pivot-table-fields-host',
              }),
            }),
          ),
        ),
      );
    render(customTheme, false);
    const panel = host.querySelector<HTMLElement>(
      '.gc-designer-pivot-table-panel',
    )!;
    const content = host.querySelector('.gc-designer-pivot-table-fields-host');
    expect(panel.style.background).toBe('rgb(241, 242, 243)');
    render(darkTheme, true);
    expect(panel.style.display).toBe('none');
    expect(panel.style.background).toBe('rgb(32, 33, 34)');
    expect(host.querySelector('.gc-designer-pivot-table-fields-host')).toBe(
      content,
    );
  });
});
