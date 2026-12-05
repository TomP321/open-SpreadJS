// @vitest-environment jsdom
import { ConfigProvider, theme, type ThemeConfig } from 'antd';
import { act, createElement, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { Designer } from '../lib/designer.ts';
import {
  ChangeChartTypeBody,
  InsertChartBody,
} from '../lib/dialogs/ChartTypeDialogs.tsx';
import {
  CellStatesManagerBody,
  CreateCellStateBody,
} from '../lib/dialogs/CellStatesDialogs.tsx';
import { stubCanvas2d } from './canvas-stub.js';

stubCanvas2d();
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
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
let host: HTMLElement;
let root: Root;
let consumerTheme: ThemeConfig;
let designer: Designer;

beforeEach(() => {
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
  consumerTheme = light;
  designer = Object.assign(Object.create(Designer.prototype), {
    gc: GC,
    resources: {},
  });
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});
function render(node: ReactNode) {
  root.render(createElement(ConfigProvider, { theme: consumerTheme }, node));
}
function control<T extends HTMLElement | SVGElement>(selector: string): T {
  const element = host.querySelector<T>(selector);
  if (!element) throw new Error('Missing control: ' + selector);
  return element;
}

describe('consumer-themed chart and cell-state dialogs', () => {
  it('repaints the Insert Chart gallery and preview without changing selection or keyboard focus', () => {
    let data: Record<string, unknown> = { category: 'Column', tile: 0 };
    const update = (path: string | undefined, value: unknown) => {
      if (path) data = { ...data, [path]: value };
      draw();
    };
    const draw = () =>
      render(createElement(InsertChartBody, { designer, data, update }));
    act(draw);
    const tile = control<HTMLElement>(
      '[role=menuitemradio][aria-label="Stacked Column"]',
    );
    act(() => {
      tile.focus();
      tile.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Enter',
          bubbles: true,
          cancelable: true,
        }),
      );
    });
    const glyph = control<SVGRectElement>(
      '[role=menuitemradio][aria-checked=true].gc-chart-type-tile svg rect',
    );
    const canvas = control<HTMLCanvasElement>(
      '.gc-insert-chart-preview canvas',
    );
    const surface = control('.gc-insert-chart-dialog');
    expect(data.tile).toBe(1);
    expect(surface.style.getPropertyValue('--sjs-dialog-control-height')).toBe(
      '32px',
    );
    expect(glyph.getAttribute('fill')).toBe('#123456');
    expect(canvas.width).toBe(190);
    consumerTheme = dark;
    act(draw);
    expect(control('[role=menuitemradio][aria-label="Stacked Column"]')).toBe(
      tile,
    );
    expect(control('.gc-insert-chart-preview canvas')).toBe(canvas);
    expect(tile.getAttribute('aria-checked')).toBe('true');
    expect(document.activeElement).toBe(tile);
    expect(surface.style.getPropertyValue('--sjs-dialog-control-height')).toBe(
      '48px',
    );
    expect(glyph.getAttribute('fill')).toBe(
      theme.getDesignToken(dark).colorPrimary,
    );
    expect(canvas.width).toBe(190);
    expect(data).toEqual({ category: 'Column', tile: 1 });
  });

  it('uses token-based list heights in Change Chart Type and retains the combo selection', () => {
    const data = {
      category: 'Combo',
      tile: 3,
      series: [{ name: 'North', chartType: 0, axisGroup: 1 }],
    };
    const update = vi.fn();
    const draw = () =>
      render(createElement(ChangeChartTypeBody, { designer, data, update }));
    act(draw);
    const list = control<HTMLElement>('[role=listbox]');
    const series = control('.gc-chart-type-series');
    const checkbox = control<HTMLInputElement>(
      '[aria-label="Secondary axis for North"]',
    );
    expect(list.style.maxHeight).toBe('448px');
    expect(series.style.maxHeight).toBe('256px');
    act(() => checkbox.focus());
    consumerTheme = dark;
    act(draw);
    expect(control('[role=listbox]')).toBe(list);
    expect(list.style.maxHeight).toBe('672px');
    expect(series.style.maxHeight).toBe('384px');
    expect(control('[aria-label="Secondary axis for North"]')).toBe(checkbox);
    expect(checkbox.checked).toBe(true);
    expect(document.activeElement).toBe(checkbox);
    expect(update).not.toHaveBeenCalled();
  });

  it('reflows the manager table and create form without overriding workbook preview colors or draft', () => {
    const style = { backColor: '#ff0000', foreColor: '#0000ff' };
    const manager = {
      selected: 0,
      rows: [{ row: 0, col: 0, rowCount: 1, colCount: 1, state: 1, style }],
    };
    const create = { state: 1, range: 'A1', style };
    const update = vi.fn();
    const draw = () =>
      render(
        createElement(
          'section',
          null,
          createElement(CellStatesManagerBody, {
            designer,
            data: manager,
            update,
          }),
          createElement(CreateCellStateBody, {
            designer,
            data: create,
            update,
          }),
        ),
      );
    act(draw);
    const list = control('.gc-cell-states-list');
    const field = control<HTMLInputElement>('#gc-cell-state-range');
    const group = control('.gc-create-cell-state-range');
    const swatch = control('.gc-create-cell-state-swatch');
    expect(list.style.maxHeight).toBe('320px');
    expect(group.style.borderColor).toBe('rgb(52, 86, 120)');
    expect(swatch.style.backgroundColor).toBe('rgb(255, 0, 0)');
    act(() => field.focus());
    consumerTheme = dark;
    act(draw);
    expect(control('#gc-cell-state-range')).toBe(field);
    expect(control('.gc-cell-states-list')).toBe(list);
    expect(list.style.maxHeight).toBe('480px');
    expect(group.style.borderColor).toBe('rgb(170, 187, 238)');
    expect(swatch.style.backgroundColor).toBe('rgb(255, 0, 0)');
    expect(swatch.style.color).toBe('rgb(0, 0, 255)');
    expect(field.value).toBe('A1');
    expect(document.activeElement).toBe(field);
    expect(control('tbody tr').getAttribute('aria-selected')).toBe('true');
    expect(update).not.toHaveBeenCalled();
  });
});
