// @vitest-environment jsdom
import { theme } from 'antd';
import { act } from 'react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Designer, ThemeTokens } from '../lib/main.ts';
import { stubCanvas2d } from './canvas-stub.js';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

describe('Designer imperative ConfigProvider theme', () => {
  let host: HTMLDivElement;
  let designer: Designer;

  beforeEach(async () => {
    stubCanvas2d();
    host = document.createElement('div');
    document.body.append(host);
    await act(async () => {
      designer = new Designer(host);
      await designer.waitForDefaultTemplateLoaded();
    });
  });

  afterEach(async () => {
    await act(async () => designer.destroy());
    host.remove();
  });

  it('uses the compact workspace preset only in the absence of an explicit theme', async () => {
    const shell = host.querySelector<HTMLElement>('[role="main"]')!;
    expect(shell.style.backgroundColor).toBe('rgb(238, 242, 247)');
    expect(shell.style.getPropertyValue('--sjs-dialog-control-height')).toBe('28px');
    expect(shell.style.getPropertyValue('--sjs-color-brand-background')).toBe('#285b9a');

    await act(async () => designer.setConfigProviderTheme({ token: { controlHeight: 36 } }));
    expect(shell.style.getPropertyValue('--sjs-dialog-control-height')).toBe('36px');
    await act(async () => designer.setConsumerConfigProviderTheme({ token: { controlHeight: 40 } }));
    expect(shell.style.getPropertyValue('--sjs-dialog-control-height')).toBe('40px');
    await act(async () => designer.setConsumerConfigProviderTheme());
    expect(shell.style.getPropertyValue('--sjs-dialog-control-height')).toBe('36px');
    await act(async () => designer.setConfigProviderTheme());
    expect(shell.style.getPropertyValue('--sjs-dialog-control-height')).toBe('28px');
  });

  it('applies consumer light, dark and default themes without recreating the workbook or shell', async () => {
    const workbook = designer.getWorkbook();
    const legacyTheme = designer.getTheme();
    const shell = host.querySelector<HTMLElement>('[role="main"]')!;
    const sheetHost = designer.sheetHost;
    const activeSheet = workbook.getActiveSheet();
    await act(async () => activeSheet.setValue(0, 0, 'Preserved'));

    await act(async () => designer.setConfigProviderTheme({
      token: { fontFamily: 'serif', fontSize: 18, colorBgLayout: '#efefef' },
    }));
    expect(shell.style.fontFamily).toBe('serif');
    expect(shell.style.fontSize).toBe('18px');
    expect(shell.style.backgroundColor).toBe('rgb(239, 239, 239)');

    await act(async () => designer.setConfigProviderTheme({
      algorithm: theme.darkAlgorithm,
      token: { fontFamily: 'monospace', fontSize: 20, colorText: '#eeeeee', colorBgLayout: '#202020' },
    }));
    expect(shell.style.fontFamily).toBe('monospace');
    expect(shell.style.fontSize).toBe('20px');
    expect(shell.style.color).toBe('rgb(238, 238, 238)');
    expect(shell.style.backgroundColor).toBe('rgb(32, 32, 32)');

    await act(async () => designer.setConfigProviderTheme());
    const defaults = theme.getDesignToken();
    expect(shell.style.fontSize).toBe(`${defaults.fontSize}px`);
    expect(shell.style.backgroundColor).not.toBe('rgb(32, 32, 32)');
    expect(host.querySelector('[role="main"]')).toBe(shell);
    expect(host.contains(sheetHost)).toBe(true);
    expect(designer.getWorkbook()).toBe(workbook);
    expect(activeSheet.getValue(0, 0)).toBe('Preserved');
    expect(designer.getTheme()).toEqual(legacyTheme);
  });

  it('preserves the draft, focus and Save File result during theme updates', async () => {
    let result: ReturnType<Designer['openSaveFileDialog']> | undefined;
    await act(async () => { result = designer.openSaveFileDialog('csv'); });
    const field = document.body.querySelector<HTMLInputElement>('input[aria-label="File Name:"]')!;
    await act(async () => {
      field.focus();
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(field, 'Budget');
      field.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await act(async () => designer.setConfigProviderTheme({ algorithm: theme.darkAlgorithm }));
    expect(document.body.querySelector('input[aria-label="File Name:"]')).toBe(field);
    expect(field.value).toBe('Budget');
    expect(document.activeElement).toBe(field);

    await act(async () => designer.setConfigProviderTheme());
    expect(document.body.querySelector('input[aria-label="File Name:"]')).toBe(field);
    expect(document.activeElement).toBe(field);
    await act(async () => {
      field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    });
    expect(await result).toEqual({ fileName: 'Budget', excelFileType: 'csv' });
  });

  it('prefers the effective consumer theme, then the imperative theme, then the compact Designer preset', async () => {
    const shell = host.querySelector<HTMLElement>('[role="main"]')!;
    await act(async () => designer.setConfigProviderTheme({ token: { colorText: '#112233', fontSize: 17 } }));
    expect(shell.style.fontSize).toBe('17px');
    await act(async () => designer.setConsumerConfigProviderTheme({ token: { colorText: '#445566', fontSize: 21 } }));
    expect(shell.style.fontSize).toBe('21px');
    expect(shell.style.color).toBe('rgb(68, 85, 102)');
    await act(async () => designer.setConfigProviderTheme({ token: { colorText: '#778899', fontSize: 19 } }));
    expect(shell.style.fontSize).toBe('21px');
    await act(async () => designer.setConsumerConfigProviderTheme({ token: { colorText: '#445566' } }));
    expect(shell.style.fontSize).toBe(`${theme.getDesignToken().fontSize}px`);
    await act(async () => designer.setConsumerConfigProviderTheme());
    expect(shell.style.fontSize).toBe('19px');
    expect(shell.style.color).toBe('rgb(119, 136, 153)');
    await act(async () => designer.setConfigProviderTheme());
    expect(shell.style.fontSize).toBe(`${theme.getDesignToken().fontSize}px`);
  });

  it('retains historical keys, partial merge and reset without overriding UI tokens', async () => {
    const shell = host.querySelector<HTMLElement>('[role="main"]')!;
    const defaults = designer.getTheme();
    await act(async () => designer.setConfigProviderTheme({ token: { colorText: '#112233', colorBgLayout: '#eeeeee' } }));
    await act(async () => designer.setTheme({ colorForeground: '#ff0000', colorBackground: '#1f1f1f', borderRadiusM: '29px' }));
    await act(async () => designer.setTheme({ colorStroke: '#123456' }));
    expect(designer.getTheme()).toEqual({ ...defaults, colorForeground: '#ff0000', colorBackground: '#1f1f1f', borderRadiusM: '29px', colorStroke: '#123456' });
    expect(host.style.getPropertyValue('--sjs-color-foreground')).toBe('#ff0000');
    expect(host.style.getPropertyValue('--sjs-border-radius-m')).toBe('29px');
    expect(shell.style.getPropertyValue('--sjs-color-foreground')).toBe('#112233');
    expect(shell.style.color).toBe('rgb(17, 34, 51)');
    expect(shell.style.backgroundColor).toBe('rgb(238, 238, 238)');
    const copy = designer.getTheme();
    copy.colorForeground = '#ffffff';
    expect(designer.getTheme().colorForeground).toBe('#ff0000');
    const allOverrides = Object.fromEntries(Object.keys(ThemeTokens).map(key => [key, 'var(--extension-color)']));
    await act(async () => designer.setTheme(allOverrides));
    expect(designer.getTheme()).toEqual(allOverrides);
    for (const cssVariable of Object.values(ThemeTokens)) {
      expect(host.style.getPropertyValue(cssVariable)).toBe('var(--extension-color)');
    }
    await act(async () => designer.setTheme(null));
    for (const cssVariable of Object.values(ThemeTokens)) {
      expect(host.style.getPropertyValue(cssVariable)).toBe('');
    }
    expect(designer.getTheme()).toEqual(defaults);
    expect(host.style.getPropertyValue('--sjs-color-foreground')).toBe('');
    expect(host.style.getPropertyValue('--sjs-border-radius-m')).toBe('');
    expect(shell.style.color).toBe('rgb(17, 34, 51)');
  });

  it('ignores theme updates after destroy', async () => {
    await act(async () => designer.destroy());
    expect(() => designer.setConfigProviderTheme({ token: { fontSize: 22 } })).not.toThrow();
    expect(host.querySelector('[role="main"]')).toBeNull();
  });
});
