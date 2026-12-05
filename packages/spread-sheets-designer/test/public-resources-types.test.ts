import { describe, expect, expectTypeOf, it } from 'vitest';
import type { ThemeConfig } from 'antd';
import type { ReactNode } from 'react';
import {
  Designer,
  englishResources,
  getResources,
  setResources,
  ThemeTokens,
  type DesignerConfigProviderTheme,
  type DesignerControls,
  type DesignerProviderProps,
  type ITheme,
  useDesignerControls,
  useDesignerVersion,
} from '../lib/main.ts';

describe('public Designer resources and presentation types', () => {
  it('exposes the English catalog and merges overrides without changing it', () => {
    expect(englishResources.ribbon.home.bold).toBe('Bold');
    expect(getResources()).toMatchObject({
      ribbon: { home: { bold: 'Bold' } },
    });
    setResources({
      ribbon: { home: { bold: 'Grassetto' } },
      custom: { labels: ['one', 'two'], title: 'Primo' },
    });
    setResources({ custom: { labels: ['three'] } });
    expect(getResources()).toMatchObject({
      ribbon: {
        home: {
          bold: 'Grassetto',
          italic: englishResources.ribbon.home.italic,
        },
      },
      custom: { labels: ['three'], title: 'Primo' },
    });
    expect(englishResources.ribbon.home.bold).toBe('Bold');
    expect(englishResources).not.toHaveProperty('custom');
  });

  it('preserves structural peer compatibility and the scoped React contracts', () => {
    expectTypeOf<ThemeConfig>().toExtend<DesignerConfigProviderTheme>();
    expectTypeOf<Designer['setConfigProviderTheme']>()
      .parameter(0)
      .toEqualTypeOf<DesignerConfigProviderTheme | undefined>();
    expectTypeOf<Designer['setTheme']>()
      .parameter(0)
      .toEqualTypeOf<Partial<ITheme> | null>();
    expectTypeOf<Designer['getTheme']>().returns.toEqualTypeOf<ITheme>();
    expectTypeOf<keyof ITheme>().toEqualTypeOf<keyof typeof ThemeTokens>();
    expectTypeOf<DesignerProviderProps['designer']>().toEqualTypeOf<Designer>();
    expectTypeOf<
      DesignerProviderProps['children']
    >().toEqualTypeOf<ReactNode>();
    expectTypeOf<DesignerControls>().toHaveProperty('getWorkbook');
    expectTypeOf<DesignerControls>().not.toHaveProperty('destroy');
    expectTypeOf(useDesignerControls).returns.toEqualTypeOf<DesignerControls>();
    expectTypeOf(useDesignerVersion).returns.toEqualTypeOf<number>();
  });
});
