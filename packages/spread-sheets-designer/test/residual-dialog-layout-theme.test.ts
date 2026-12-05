// @vitest-environment jsdom
import { ConfigProvider, theme, type ThemeConfig } from 'antd';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Designer } from '../lib/designer.ts';
import { DialogHost } from '../lib/dialogs/DialogHost.tsx';
import { extraTemplates } from '../lib/dialogs/extra-templates.ts';
import { compactTemplateWidths } from '../lib/dialogs/compact-template-widths.ts';
import type { DialogState } from '../lib/designer-api.ts';
import { englishResources } from '../lib/resources.ts';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
const light: ThemeConfig = { token: { controlHeight: 32, marginSM: 12 } };
const dark: ThemeConfig = {
  algorithm: theme.darkAlgorithm,
  token: { controlHeight: 48, marginSM: 20 },
};

describe('consumer-themed remaining object and color dialogs', () => {
  let host: HTMLDivElement;
  let root: Root;
  let designer: Designer;
  beforeEach(() => {
    host = document.createElement('div');
    document.body.append(host);
    root = createRoot(host);
    designer = Object.assign(Object.create(Designer.prototype), {
      resources: englishResources,
      closeDialog: vi.fn(),
      invalidate: vi.fn(),
    });
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  function entry(name: string, data: DialogState['data']): DialogState {
    const template = extraTemplates.find((item) => item.templateName === name);
    if (!template) throw new Error('Missing template: ' + name);
    return { name, template, data, nonce: 0 };
  }
  function render(dialog: DialogState, consumerTheme: ThemeConfig): void {
    act(() =>
      root.render(
        createElement(
          ConfigProvider,
          { theme: consumerTheme },
          createElement(DialogHost, { designer, entry: dialog }),
        ),
      ),
    );
  }
  function control<T extends HTMLElement = HTMLElement>(selector: string): T {
    const element = host.querySelector<T>(selector);
    if (!element) throw new Error('Missing control: ' + selector);
    return element;
  }

  it.each([
    ['shapeSizeDialogTemplate', 'left', 25, '.gc-shape-size-left'],
    ['cameraShapeDialogTemplate', 'reference', 'A1:B2', '.gc-camera-reference'],
    ['resizeTableDialogTemplate', 'range', 'A1:D8', '.gc-resize-table-range'],
    [
      'sparklineWeightDialogTemplate',
      'weight',
      '2.5',
      '.gc-sparkline-weight-value',
    ],
    [
      'chartAltTextDialogTemplate',
      'alt',
      'Sales by month',
      '.gc-alt-text-value',
    ],
  ] as const)(
    '%s scales without losing field identity, data or focus',
    (name, binding, value, selector) => {
      const width = compactTemplateWidths.get(name)!; // width factor of the template, in control heights
      const dialog = entry(name, { [binding]: value });
      render(dialog, light);
      const surface = control('.gc-dialog-compact-flow');
      const field = control<HTMLInputElement>(selector);
      expect(surface.style.width).toBe(`${32 * width}px`);
      expect(surface.style.height).toBe('auto');
      act(() => field.focus());
      render(dialog, dark);
      expect(surface.style.width).toBe(`${48 * width}px`);
      expect(surface.style.getPropertyValue('--sjs-dialog-gap')).toBe('20px');
      expect(control(selector)).toBe(field);
      expect(document.activeElement).toBe(field);
      expect(field.value).toBe(String(value));
      expect(dialog.data[binding]).toBe(value);
    },
  );

  it('scales the spectrum and retains manual RGB values and slider identity', () => {
    const dialog = entry('tabColorDialog', {
      red: '18',
      green: '52',
      blue: '86',
    });
    render(dialog, light);
    const spectrum = control('[aria-label="Color spectrum"]');
    const slider = control('[role=slider][aria-label=Lightness]');
    const red = control<HTMLInputElement>('input[aria-label="Red:"]');
    expect(spectrum.style.minHeight).toBe('160px');
    expect(red.style.width).toBe('96px');
    act(() => red.focus());
    render(dialog, dark);
    expect(spectrum.style.minHeight).toBe('240px');
    expect(red.style.width).toBe('144px');
    expect(control('[role=slider][aria-label=Lightness]')).toBe(slider);
    expect(document.activeElement).toBe(red);
    expect(
      Array.from(
        host.querySelectorAll<HTMLInputElement>('input[type=number]'),
      ).map((input) => input.value),
    ).toEqual(['18', '52', '86']);
    expect(dialog.data).toEqual({
      red: '18',
      green: '52',
      blue: '86',
      dialogTitle: 'Color',
    });
  });

  it('sizes chart color editors from the provider without replacing the selected colors', () => {
    const dialog = entry('formatChartAreaDialogTemplate', {
      fill: '#123456',
      stroke: '#abcdef',
    });
    render(dialog, light);
    const combo = control('[role=combobox]');
    const swatch = control('[role=combobox] span[aria-hidden=true]');
    const wrapper = control('.gc-dialog-color > div');
    expect(wrapper.style.width).toBe('96px');
    const background = swatch.style.background;
    expect(background).toBe('rgb(18, 52, 86)');
    act(() => combo.focus());
    render(dialog, dark);
    expect(wrapper.style.width).toBe('144px');
    expect(control('[role=combobox]')).toBe(combo);
    expect(document.activeElement).toBe(combo);
    expect(swatch.style.background).toBe(background);
    expect(dialog.data).toEqual({
      fill: '#123456',
      stroke: '#abcdef',
      dialogTitle: 'Format Chart Area',
    });
  });
});
