// @vitest-environment jsdom
import { ConfigProvider, theme, type ThemeConfig } from 'antd';
import { act, createElement, Fragment } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { DesignerContext } from '../lib/store.ts';
import { FormulaBar } from '../lib/formula-bar.tsx';
import { FormulaEditorPanel } from '../lib/formula-editor-panel.tsx';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
  value: () => null,
  configurable: true,
});

it('inherits live consumer tokens without losing the formula, reference colors or drag state', () => {
  const workbook = new GC.Spread.Sheets.Workbook();
  workbook.setSheetCount(1);
  workbook.getActiveSheet().setFormula(0, 0, 'B1+C1');
  const designer = {
    getWorkbook: () => workbook,
    subscribe: () => () => undefined,
    getVersion: () => 0,
    resources: {},
    getSelectionInfo: () => ({ reference: 'A1', formula: 'B1+C1' }),
    _formulaBarHeight: 22,
  };
  const host = document.createElement('div');
  host.className = 'gc-designer-container';
  host.style.setProperty('--designer-font', 'sans-serif');
  document.body.append(host);
  const root = createRoot(host);
  const render = (consumerTheme: ThemeConfig) =>
    act(() =>
      root.render(
        createElement(
          ConfigProvider,
          { theme: consumerTheme },
          // This fixture implements just the Designer operations consumed by the formula components.
          createElement(
            DesignerContext.Provider,
            { value: designer as never },
            createElement(
              Fragment,
              null,
              createElement(FormulaBar),
              createElement(FormulaEditorPanel),
            ),
          ),
        ),
      ),
    );
  const find = (selector: string) => host.querySelector<HTMLElement>(selector)!;
  try {
    render({
      token: {
        colorBgContainer: '#f1f2f3',
        colorText: '#123456',
        colorBorder: '#234567',
        colorBorderSecondary: '#345678',
        fontFamily: 'serif',
        fontSize: 18,
        borderRadiusSM: 9,
        borderRadius: 11,
        paddingXS: 13,
        controlHeightSM: 32,
      },
    });
    const panel = find('.gc-designer-formula-panel');
    const box = find('.gc-designer-formula-bar-text-box');
    const editor = find('.gc-designer-formula-editor-panel');
    const input = host.querySelector<HTMLInputElement>(
      '.gc-designer-formula-input',
    )!;
    const layer = find('.gc-designer-formula-color-layer');
    const referenceColors = [...layer.querySelectorAll('span')].map(
      (span) => span.style.color,
    );
    expect(input.value).toBe('=B1+C1');
    expect(referenceColors).toContain('rgb(0, 0, 255)');
    expect(panel.style.getPropertyValue('--designer-font')).toBe('serif');
    expect(panel.style.fontSize).toBe('18px');
    expect(find('.gc-designer-formula-bar').style.height).toBe('32px');
    expect(box.style.background).toBe('rgb(241, 242, 243)');
    expect(box.style.borderColor).toBe('rgb(35, 69, 103)');
    expect(box.style.borderRadius).toBe('9px');
    expect(box.style.caretColor).toBe('#123456');
    expect(box.style.paddingInline).toBe('13px');
    expect(editor.style.borderRadius).toBe('11px');
    expect(editor.style.bottom).toBe('32px');

    render({
      algorithm: theme.darkAlgorithm,
      token: {
        colorBgContainer: '#202122',
        colorText: '#bcdabc',
        colorBorder: '#456789',
        colorBorderSecondary: '#56789a',
        fontFamily: 'monospace',
        fontSize: 16,
        borderRadiusSM: 5,
        borderRadius: 7,
        paddingXS: 6,
        controlHeightSM: 28,
      },
    });
    expect(find('.gc-designer-formula-input')).toBe(input);
    expect(input.value).toBe('=B1+C1');
    expect(
      [...layer.querySelectorAll('span')].map((span) => span.style.color),
    ).toEqual(referenceColors);
    expect(panel.style.getPropertyValue('--designer-font')).toBe('monospace');
    expect(panel.style.fontSize).toBe('16px');
    expect(find('.gc-designer-formula-bar').style.height).toBe('28px');
    expect(box.style.background).toBe('rgb(32, 33, 34)');
    expect(box.style.borderColor).toBe('rgb(69, 103, 137)');
    expect(box.style.borderRadius).toBe('5px');
    expect(box.style.caretColor).toBe('#bcdabc');
    expect(box.style.paddingInline).toBe('6px');
    expect(editor.style.background).toBe(box.style.background);
    expect(editor.style.borderRadius).toBe('7px');
    expect(editor.style.bottom).toBe('28px');
    expect(host.style.getPropertyValue('--designer-font')).toBe('sans-serif');
    expect(designer._formulaBarHeight).toBe(22);
    const handle = find('.gc-designer-resize-container-bottom-handle');
    act(() =>
      handle.dispatchEvent(
        new MouseEvent('mousedown', {
          bubbles: true,
          cancelable: true,
          clientY: 100,
        }),
      ),
    );
    act(() =>
      document.dispatchEvent(new MouseEvent('mousemove', { clientY: 160 })),
    );
    act(() => document.dispatchEvent(new MouseEvent('mouseup')));
    expect(designer._formulaBarHeight).toBe(82);
    expect(find('.gc-designer-formula-bar').style.height).toBe('88px');
    expect(box.querySelector('textarea')?.value).toBe('=B1+C1');
  } finally {
    act(() => root.unmount());
    host.remove();
    workbook.destroy();
  }
});
