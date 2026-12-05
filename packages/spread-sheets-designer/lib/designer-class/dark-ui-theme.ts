import { theme as antdTheme, type ThemeConfig } from 'antd';
import type { DesignerConfigProviderTheme } from '../config-provider-theme.ts';

/** Surface colours measured on the reference dark chrome (host, ribbon panel, separators, accent). Used with the dark algorithm. */
export const darkColourTheme: ThemeConfig = {
  token: {
    colorPrimary: '#4a98e8',
    colorText: '#ffffff',
    colorTextSecondary: 'rgba(255, 255, 255, .65)',
    colorTextDisabled: '#8a8a8a',
    colorBorder: '#666666',
    colorBorderSecondary: '#666666',
    colorBgLayout: '#141414',
    colorBgContainer: '#292929',
    colorBgElevated: '#292929',
    colorBgContainerDisabled: '#333333',
    colorBgTextHover: '#3a3a3a',
    colorBgTextActive: '#454545',
    boxShadowTertiary:
      'rgba(0, 0, 0, .24) 0px 0px 2px, rgba(0, 0, 0, .28) 0px 2px 4px',
  },
  components: {
    Tabs: {
      itemColor: '#ffffff',
      itemSelectedColor: '#ffffff',
      itemHoverColor: '#ffffff',
      itemActiveColor: '#ffffff',
      inkBarColor: '#60bd81',
    },
    Input: { activeBorderColor: '#666666', hoverBorderColor: '#666666' },
  },
};

/** Whether the consumer's algorithm (single or list) includes Ant Design's dark algorithm. */
export function usesDarkAlgorithm(
  consumer?: DesignerConfigProviderTheme,
): boolean {
  const algorithm = consumer?.algorithm as unknown; // the published theme type is structural; compared by identity here
  const list = Array.isArray(algorithm) ? algorithm : [algorithm];
  return list.includes(antdTheme.darkAlgorithm);
}
