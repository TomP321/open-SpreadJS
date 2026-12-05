// @vitest-environment jsdom
import { ConfigProvider, theme, type ThemeConfig } from 'antd';
import { act, createElement, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Designer } from '../lib/designer.ts';
import {
  BarcodeBody,
  MoveChartBody,
  PageMargins,
  SlicerFieldList,
} from '../lib/dialogs/InsertDialogs.tsx';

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

function render(body: ReactNode): void {
  root.render(createElement(ConfigProvider, { theme: consumerTheme }, body));
}
function control<T extends HTMLElement | SVGElement>(selector: string): T {
  const element = host.querySelector<T>(selector);
  if (!element) throw new Error('Missing control: ' + selector);
  return element;
}

describe('consumer-themed insert and print dialogs', () => {
  it('themes the Barcode options group and retains the explicit color and focused value', () => {
    const data = { barcodeType: 'QRCODE', value: 'Sample', color: '#a12b34' };
    const update = vi.fn();
    const draw = () => render(createElement(BarcodeBody, { data, update }));
    act(draw);
    const group = control<HTMLElement>('fieldset');
    const field = control<HTMLInputElement>('input[aria-label="Value"]');
    expect(group.style.borderColor).toBe('rgb(52, 86, 120)');
    act(() => field.focus());
    consumerTheme = dark;
    act(draw);
    expect(group.style.borderColor).toBe('rgb(170, 187, 238)');
    expect(control('input[aria-label="Value"]')).toBe(field);
    expect(field.value).toBe('Sample');
    expect(document.activeElement).toBe(field);
    expect(control<HTMLInputElement>('input[aria-label="Color"]').value).toBe(
      '#a12b34',
    );
    expect(update).not.toHaveBeenCalled();
  });

  it('resizes chart glyphs and the Slicer viewport while preserving choices', () => {
    const update = vi.fn();
    const data = { mode: 'new', newSheetName: 'Chart1' };
    const fields = [{ id: 'a', pivot: 'P', field: 'City', checked: true }];
    const draw = () =>
      render(
        createElement(
          'div',
          null,
          createElement(MoveChartBody, { data, update }),
          createElement(SlicerFieldList, { data: { fields }, update }),
        ),
      );
    act(draw);
    const thumb = control<SVGElement>('.gc-move-chart-thumb');
    const list = control<HTMLElement>('[role=listbox]');
    const checkbox = control<HTMLInputElement>('input[aria-label="City"]');
    expect(thumb.style.width).toBe('32px');
    expect(list.style.maxHeight).toBe('384px');
    act(() => checkbox.focus());
    consumerTheme = dark;
    act(draw);
    expect(thumb.style.width).toBe('48px');
    expect(list.style.maxHeight).toBe('576px');
    expect(list.style.borderColor).toBe('rgb(170, 187, 238)');
    expect(control('input[aria-label="City"]')).toBe(checkbox);
    expect(document.activeElement).toBe(checkbox);
    expect(checkbox.checked).toBe(true);
    expect(
      control<HTMLInputElement>('input[aria-label="New sheet name"]').value,
    ).toBe('Chart1');
    expect(update).not.toHaveBeenCalled();
  });

  it('resizes the margin preview without altering print margins', () => {
    const designer: Designer = Object.assign(
      Object.create(Designer.prototype),
      { print: vi.fn() },
    );
    const data = { draft: { margins: { top: 0.75 } } };
    const update = vi.fn();
    const draw = () =>
      render(createElement(PageMargins, { data, ctx: { designer }, update }));
    act(draw);
    const preview = control<SVGElement>('.gc-margin-preview');
    const field = control<HTMLInputElement>('input[aria-label="Top:"]');
    expect(preview.getAttribute('width')).toBe('96');
    act(() => field.focus());
    consumerTheme = dark;
    act(draw);
    expect(preview.getAttribute('width')).toBe('144');
    expect(control('input[aria-label="Top:"]')).toBe(field);
    expect(field.value).toBe('0.75');
    expect(document.activeElement).toBe(field);
    expect(update).not.toHaveBeenCalled();
  });
});
