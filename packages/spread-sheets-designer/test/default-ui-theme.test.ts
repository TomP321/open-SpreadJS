// @vitest-environment jsdom
import { theme } from 'antd';
import { act } from 'react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { Designer } from '../lib/main.ts';
import { resolveDefaultUiTheme } from '../lib/designer-class/default-ui-theme.ts';
import { stubCanvas2d } from './canvas-stub.js';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

describe('Designer default UI theme', () => {
  it('carries the reference geometry and light colours when the consumer picks no algorithm', () => {
    const resolved = resolveDefaultUiTheme();
    expect(resolved.token).toMatchObject({
      fontSize: 12,
      colorText: '#242424',
      colorBgLayout: '#f5f5f5',
      borderRadius: 4,
    });
    expect(resolved.components?.Tabs).toMatchObject({
      titleFontSize: 14,
      inkBarColor: '#217346',
      itemColor: '#242424',
    });
    expect(resolved.components?.Menu).toMatchObject({ itemHeight: 26 });
  });

  it('leaves the colours to the consumer algorithm but keeps the geometry', () => {
    const resolved = resolveDefaultUiTheme({ algorithm: theme.darkAlgorithm });
    expect(resolved.token).toMatchObject({ fontSize: 12, borderRadius: 4 });
    expect(resolved.token).not.toHaveProperty('colorText');
    expect(resolved.token).not.toHaveProperty('colorBgLayout');
    expect(resolved.components?.Tabs).not.toHaveProperty('itemColor');
  });

  describe('in a mounted Designer', () => {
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

    it('applies the default theme with no consumer theme and lets a consumer theme override it', async () => {
      const shell = host.querySelector<HTMLElement>('[role="main"]')!;
      expect(shell.style.fontSize).toBe('12px');
      expect(shell.style.fontFamily).toContain('Segoe UI');
      expect(shell.style.backgroundColor).toBe('rgb(245, 245, 245)');
      expect(shell.style.color).toBe('rgb(36, 36, 36)');

      await act(async () =>
        designer.setConfigProviderTheme({
          token: { fontSize: 17, colorBgLayout: '#efefef' },
        }),
      );
      expect(shell.style.fontSize).toBe('17px');
      expect(shell.style.backgroundColor).toBe('rgb(239, 239, 239)');
      // Tokens the consumer did not touch keep the Designer default.
      expect(shell.style.color).toBe('rgb(36, 36, 36)');

      await act(async () =>
        designer.setConsumerConfigProviderTheme({ token: { fontSize: 21 } }),
      );
      expect(shell.style.fontSize).toBe('21px');

      await act(async () => {
        designer.setConsumerConfigProviderTheme();
        designer.setConfigProviderTheme();
      });
      expect(shell.style.fontSize).toBe('12px');
      expect(host.querySelector('[role="main"]')).toBe(shell);
    });

    it('lets a consumer dark algorithm derive the colours instead of the light defaults', async () => {
      const shell = host.querySelector<HTMLElement>('[role="main"]')!;
      await act(async () =>
        designer.setConfigProviderTheme({ algorithm: theme.darkAlgorithm }),
      );
      expect(shell.style.color).not.toBe('rgb(36, 36, 36)');
      expect(shell.style.backgroundColor).not.toBe('rgb(245, 245, 245)');
    });
  });
});
