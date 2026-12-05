import { theme } from 'antd';
import { describe, expect, it } from 'vitest';
import { resolveDesignerUiTheme } from '../lib/designer-class/default-ui-theme.ts';
import { darkColourTheme } from '../lib/designer-class/dark-ui-theme.ts';
import { contextSurfaceColours } from '../lib/context-menu-theme.ts';

describe('default Designer theme with the dark algorithm', () => {
  it('carries the reference dark surfaces and keeps the shared geometry', () => {
    const resolved = resolveDesignerUiTheme({ algorithm: theme.darkAlgorithm });
    expect(resolved.token).toMatchObject({
      fontSize: 12,
      borderRadius: 4,
      colorBgLayout: '#141414',
      colorBgContainer: '#292929',
      colorText: '#ffffff',
    });
    expect(resolved.components?.Tabs).toMatchObject({
      inkBarColor: '#60bd81',
      itemColor: '#ffffff',
    });
  });

  it('recognises the dark algorithm inside an algorithm list and ignores other algorithms', () => {
    expect(
      resolveDesignerUiTheme({
        algorithm: [theme.darkAlgorithm, theme.compactAlgorithm],
      }).token,
    ).toMatchObject({ colorBgLayout: '#141414' });
    expect(
      resolveDesignerUiTheme({ algorithm: theme.compactAlgorithm }).token,
    ).not.toHaveProperty('colorBgLayout');
    expect(resolveDesignerUiTheme().token).toMatchObject({
      colorBgLayout: '#f5f5f5',
    });
  });

  it('keeps the context menu light on the Designer dark default, like the reference, but follows a consumer dark surface', () => {
    const defaultDark = theme.getDesignToken({
      algorithm: theme.darkAlgorithm,
      token: darkColourTheme.token,
    });
    expect(contextSurfaceColours(defaultDark)).toEqual({
      background: '#ffffff',
      color: '#444444',
    });
    const customDark = theme.getDesignToken({
      algorithm: theme.darkAlgorithm,
      token: { ...darkColourTheme.token, colorBgElevated: 'rgb(32, 33, 34)' },
    });
    expect(contextSurfaceColours(customDark).background).toBe(
      'rgb(32, 33, 34)',
    );
  });
});
