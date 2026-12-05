// @vitest-environment jsdom
import { ConfigProvider, theme, type ThemeConfig } from 'antd';
import { act, createElement, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { Designer } from '../lib/designer.ts';
import {
  HiddenEmptyCellsBody,
  SelectDataBody,
  type SelectDataDraft,
} from '../lib/dialogs/SelectDataDialogs.tsx';
import { stubCanvas2d } from './canvas-stub.js';

stubCanvas2d();
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

let host: HTMLElement;
let root: Root;
let consumerTheme: ThemeConfig;
const light: ThemeConfig = {
  token: { controlHeight: 32, colorBorder: '#345678', colorPrimary: '#123456' },
};
const dark: ThemeConfig = {
  algorithm: theme.darkAlgorithm,
  token: {
    controlHeight: 48,
    colorBorder: '#aabbee',
    colorPrimary: '#654321',
  },
};

beforeEach(() => {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  consumerTheme = light;
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

function render(body: ReactNode) {
  root.render(createElement(ConfigProvider, { theme: consumerTheme }, body));
}
function control<T extends HTMLElement>(selector: string): T {
  const element = host.querySelector<T>(selector);
  if (!element) throw new Error('Missing control: ' + selector);
  return element;
}

describe('consumer-themed chart data dialogs', () => {
  it('reflows series panels with control height and colors without changing the working copy', () => {
    const workbook = new GC.Spread.Sheets.Workbook();
    try {
      const designer: Designer = Object.assign(
        Object.create(Designer.prototype),
        { getWorkbook: () => workbook },
      );
      let data: SelectDataDraft = {
        chartName: 'chart',
        range: '=$A$1:$C$3',
        rowsAsSeries: true,
        series: [
          { name: 'North', values: '$B$2:$C$2' },
          { name: 'South', values: '$B$3:$C$3' },
        ],
        categoryRange: '$B$1:$C$1',
        categories: ['Jan', 'Feb'],
        selected: 0,
      };
      const update = (path: string, value: unknown) => {
        data = { ...data, [path]: value };
        draw();
      };
      const draw = () =>
        render(createElement(SelectDataBody, { designer, data, update }));
      act(draw);
      const editor = control<HTMLInputElement>('#sd-select-data-range-input');
      const panel = control('.sd-select-data-panel');
      const list = control('[role=listbox]');
      const second = control<HTMLElement>(
        '[role=option][aria-selected="false"]',
      );
      const highlight = control('.sd-switch-row-column svg rect:last-child');
      expect(panel.style.flexBasis).toBe('288px');
      expect(list.style.borderColor).toBe('rgb(52, 86, 120)');
      expect(highlight.getAttribute('fill')).toBe('#123456');
      act(() => {
        second.click();
        second.focus();
      });
      expect(data.selected).toBe(1);
      const workingCopy = data;
      consumerTheme = dark;
      act(draw);
      expect(control('#sd-select-data-range-input')).toBe(editor);
      expect(control('.sd-select-data-panel')).toBe(panel);
      expect(control('[role=listbox]')).toBe(list);
      expect(panel.style.flexBasis).toBe('432px');
      expect(list.style.borderColor).toBe('rgb(170, 187, 238)');
      expect(highlight.getAttribute('fill')).toBe(
        theme.getDesignToken(dark).colorPrimary,
      );
      expect(second.getAttribute('aria-selected')).toBe('true');
      expect(document.activeElement).toBe(second);
      expect(editor.value).toBe('=$A$1:$C$3');
      expect(data).toBe(workingCopy);
    } finally {
      workbook.destroy();
    }
  });

  it('retains blank-cell settings and radio focus across a theme change', () => {
    let data: Record<string, unknown> = {
      blanks: 0,
      naAsBlank: false,
      hidden: true,
    };
    const update = (path: string, value: unknown) => {
      data = { ...data, [path]: value };
      draw();
    };
    const draw = () =>
      render(createElement(HiddenEmptyCellsBody, { data, update }));
    act(draw);
    const radio = control<HTMLInputElement>(
      'input[type=radio][aria-label="Zero"]',
    );
    const checkbox = control<HTMLInputElement>('input[type=checkbox]');
    act(() => {
      radio.click();
      checkbox.click();
      radio.focus();
    });
    expect(data).toEqual({ blanks: 1, naAsBlank: true, hidden: true });
    consumerTheme = dark;
    act(draw);
    expect(control('input[type=radio][aria-label="Zero"]')).toBe(radio);
    expect(control('input[type=checkbox]')).toBe(checkbox);
    expect(radio.checked).toBe(true);
    expect(checkbox.checked).toBe(true);
    expect(document.activeElement).toBe(radio);
    expect(data).toEqual({ blanks: 1, naAsBlank: true, hidden: true });
  });
});
