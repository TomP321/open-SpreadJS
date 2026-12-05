import type { GlobalToken, ThemeConfig } from 'antd';

/**
 * Menu colours of the reference context menu: dark grey rows, a pale green highlight, light grey
 * disabled text. They are only applied on the plain white default surface; a consumer theme that
 * changes the popup background (dark algorithm, custom palette) keeps the colours it derives.
 */
const referenceMenuColours = {
  itemColor: '#444444', itemHoverColor: '#444444', itemSelectedColor: '#444444', itemActiveBg: '#d3f0e0',
  itemHoverBg: '#d3f0e0', itemSelectedBg: '#d3f0e0', itemDisabledColor: '#b1b1b1',
};

export function contextMenuTheme(token: GlobalToken): ThemeConfig {
  const isDefaultSurface = token.colorBgElevated.toLowerCase() === '#ffffff';
  return isDefaultSurface ? { components: { Menu: referenceMenuColours } } : {};
}
