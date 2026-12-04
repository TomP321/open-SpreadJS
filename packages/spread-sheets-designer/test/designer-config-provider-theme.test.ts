// @vitest-environment jsdom
import { theme } from 'antd';
import { act } from 'react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Designer } from '../lib/main.ts';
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

  it('ignores theme updates after destroy', async () => {
    await act(async () => designer.destroy());
    expect(() => designer.setConfigProviderTheme({ token: { fontSize: 22 } })).not.toThrow();
    expect(host.querySelector('[role="main"]')).toBeNull();
  });
});
