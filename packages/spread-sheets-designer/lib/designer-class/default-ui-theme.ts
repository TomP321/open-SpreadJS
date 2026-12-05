import type { ThemeConfig } from 'antd';
import { darkColourTheme, usesDarkAlgorithm } from './dark-ui-theme.ts';
import type { DesignerConfigProviderTheme } from '../config-provider-theme.ts';

/**
 * Default Ant Design theme of the Designer UI.
 *
 * It is applied by the Designer's own `ConfigProvider` underneath whatever the
 * consumer passes (React wrapper theme or `setConfigProviderTheme`), so every
 * token set here can be overridden. The values reproduce the metrics measured
 * on the reference Designer at 1440x800, DPR 1: 12px UI text in the
 * "Segoe UI" stack, 24px controls, 4px radius, a green accent and neutral
 * greys. Component tokens only carry geometry that antd would otherwise
 * inflate (row heights, paddings); surface specific tweaks live in styles.css.
 */

/** UI font of the default theme (ribbon, panels). */
export const DEFAULT_UI_FONT = '"Segoe UI", Helvetica, Verdana, sans-serif';

/** Font the reference uses inside its popups (menus, galleries); applied only while the theme font is the default. */
const POPUP_FONT =
  '"Segoe UI", Calibri, Thonburi, Arial, Verdana, sans-serif, "Mongolian Baiti", "Microsoft Yi Baiti", "Javanese Text"';

/** Font of a popup surface given the font of the active theme: the reference popup stack unless the consumer chose a font. */
export function popupFontFamily(themeFont: string): string {
  return themeFont === DEFAULT_UI_FONT ? POPUP_FONT : themeFont;
}

/** Layout and typography: valid for every algorithm (light, dark, compact). */
const geometryTheme: ThemeConfig = {
  // The reference animates nothing; instant state changes keep measurements stable.
  token: {
    fontFamily: DEFAULT_UI_FONT,
    fontSize: 12,
    fontSizeSM: 12,
    lineHeight: 1.5,
    borderRadius: 4,
    borderRadiusSM: 3,
    borderRadiusLG: 4,
    lineWidth: 1,
    controlHeight: 24,
    controlHeightSM: 22,
    marginXXS: 3,
    paddingXXS: 3,
    paddingXS: 8,
    boxShadowTertiary:
      'rgba(0, 0, 0, .12) 0px 0px 2px, rgba(0, 0, 0, .14) 0px 2px 4px',
    boxShadowSecondary:
      'rgba(0, 0, 0, .12) 0px 0px 2px, rgba(0, 0, 0, .14) 0px 4px 8px',
    motion: false,
  },
  components: {
    Tabs: {
      titleFontSize: 14,
      titleFontSizeSM: 14,
      horizontalMargin: '0',
      horizontalItemGutter: 0,
      horizontalItemPadding: '6px 12px',
      horizontalItemPaddingSM: '6px 12px',
      inkBarColor: '#217346',
    },
    Menu: {
      itemHeight: 26,
      itemPaddingInline: 8,
      itemMarginBlock: 0,
      itemMarginInline: 0,
      itemBorderRadius: 0,
      iconSize: 16,
      collapsedIconSize: 16,
      fontSize: 12,
    },
    Dropdown: { paddingBlock: 3, controlPaddingHorizontal: 8 },
    Button: {
      defaultShadow: 'none',
      primaryShadow: 'none',
      dangerShadow: 'none',
      fontWeight: 400,
      paddingInline: 8,
      paddingInlineSM: 4,
      onlyIconSize: 16,
      onlyIconSizeSM: 16,
      contentFontSize: 12,
      contentFontSizeSM: 12,
      controlHeightSM: 24,
    },
    Select: { optionHeight: 24, optionFontSize: 12, controlHeightSM: 24 },
    Input: {
      controlHeightSM: 24,
      paddingInlineSM: 4,
      activeShadow: 'none',
      errorActiveShadow: 'none',
      warningActiveShadow: 'none',
    },
    InputNumber: { controlHeightSM: 24, paddingInlineSM: 4 },
    DatePicker: { controlHeightSM: 24 },
    Checkbox: { controlInteractiveSize: 16 },
    Radio: { radioSize: 14, dotSize: 6 },
    Modal: {
      titleFontSize: 14.5,
      titleLineHeight: '30px',
      headerBg: 'transparent',
    },
    Slider: { railSize: 2, handleSize: 8, handleSizeHover: 8, dotSize: 0 },
  },
};

/** Colours measured on the reference light surface. Dropped when the consumer picks an algorithm. */
const lightColourTheme: ThemeConfig = {
  token: {
    // The reference draws its icons in this blue; the green accent is carried by component tokens.
    colorPrimary: '#367fc9',
    colorText: '#242424',
    colorTextDisabled: '#bdbdbd',
    colorBorder: '#d1d1d1',
    colorBorderSecondary: '#d1d1d1',
    colorBgLayout: '#f5f5f5',
    colorBgContainer: '#ffffff',
    colorBgContainerDisabled: '#f0f0f0',
    colorBgTextHover: '#f5f5f5',
    colorBgTextActive: '#ebebeb',
    controlItemBgActive: '#ebebeb',
    controlItemBgHover: '#f5f5f5',
  },
  components: {
    Tabs: {
      itemColor: '#242424',
      itemSelectedColor: '#242424',
      itemHoverColor: '#242424',
      itemActiveColor: '#242424',
    },
    // The reference keeps the field border unchanged on hover and focus.
    Input: { activeBorderColor: '#d1d1d1', hoverBorderColor: '#d1d1d1' },
  },
};

/** Merge two theme fragments one level deep (token and per-component tokens). */
function mergeThemes(base: ThemeConfig, extra: ThemeConfig): ThemeConfig {
  const components: NonNullable<ThemeConfig['components']> = {
    ...base.components,
  };
  for (const [name, tokens] of Object.entries(extra.components ?? {})) {
    Object.assign(components, {
      [name]: { ...(components as Record<string, object>)[name], ...tokens },
    });
  }
  return {
    ...base,
    ...extra,
    token: { ...base.token, ...extra.token },
    components,
  };
}

/**
 * Default theme given the consumer's theme. The colour part is skipped when the
 * consumer selects an algorithm, so the algorithm can derive colours.
 */
export function resolveDefaultUiTheme(
  consumer?: DesignerConfigProviderTheme,
): ThemeConfig {
  return consumer?.algorithm
    ? geometryTheme
    : mergeThemes(geometryTheme, lightColourTheme);
}

/**
 * Theme the Designer mounts underneath the consumer's: the default theme, plus the
 * reference dark surfaces when the consumer selects the dark algorithm.
 */
export function resolveDesignerUiTheme(
  consumer?: DesignerConfigProviderTheme,
): ThemeConfig {
  return usesDarkAlgorithm(consumer)
    ? mergeThemes(geometryTheme, darkColourTheme)
    : resolveDefaultUiTheme(consumer);
}
