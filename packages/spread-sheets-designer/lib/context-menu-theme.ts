import { theme as antdTheme, type GlobalToken, type ThemeConfig } from 'antd';
import { darkColourTheme } from './designer-class/dark-ui-theme.ts';

/**
 * Menu colours of the reference context menu: dark grey rows, a pale green highlight, light grey
 * disabled text. They are applied on the plain white default surface; a custom palette keeps the colours
 * it derives, but the Designer's own dark default surface is turned back to this light menu, because the
 * reference keeps its context menus light on the dark chrome.
 */
const referenceMenuColours = {
  itemColor: '#444444',
  itemHoverColor: '#444444',
  itemSelectedColor: '#444444',
  itemActiveBg: '#d3f0e0',
  itemHoverBg: '#d3f0e0',
  itemSelectedBg: '#d3f0e0',
  itemDisabledColor: '#b1b1b1',
};

/** Whether the popup surface is the Designer's own dark default (a consumer that sets its own dark surface keeps it). */
function isDefaultDarkSurface(token: GlobalToken): boolean {
  return (
    token.colorBgElevated.toLowerCase() ===
    darkColourTheme.token?.colorBgElevated
  );
}

/** Surface and text colours of the menu frame: the reference light menu on a dark theme, the theme's own otherwise. */
export function contextSurfaceColours(token: GlobalToken): {
  background: string;
  color: string;
} {
  return isDefaultDarkSurface(token)
    ? { background: '#ffffff', color: '#444444' }
    : { background: token.colorBgElevated, color: token.colorText };
}

export function contextMenuTheme(token: GlobalToken): ThemeConfig {
  if (isDefaultDarkSurface(token)) {
    return {
      algorithm: antdTheme.defaultAlgorithm,
      token: {
        colorBgElevated: '#ffffff',
        colorBgContainer: '#ffffff',
        colorText: '#444444',
        colorTextDisabled: '#b1b1b1',
        colorBorder: '#c6c6c6',
        colorBorderSecondary: '#d1d1d1',
      },
      components: { Menu: referenceMenuColours },
    };
  }
  const isDefaultSurface = token.colorBgElevated.toLowerCase() === '#ffffff';
  return isDefaultSurface ? { components: { Menu: referenceMenuColours } } : {};
}
