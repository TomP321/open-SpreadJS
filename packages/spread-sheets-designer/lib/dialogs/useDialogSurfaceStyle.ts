import { theme } from 'antd';
import type { CSSProperties } from 'react';

interface DialogSurfaceStyle extends CSSProperties {
  [variable: `--sjs-${string}`]: string | number;
}

/** Bridge remaining layout and custom preview CSS to the nearest Ant Design theme.
 * Variables are scoped to the React shell or dialog body, not the imperative host. */
export function useDialogSurfaceStyle(): DialogSurfaceStyle {
  const { token } = theme.useToken();
  return {
    color: token.colorText,
    fontFamily: token.fontFamily,
    fontSize: token.fontSize,
    lineHeight: token.lineHeight,
    '--sjs-color-foreground': token.colorText,
    '--sjs-color-foreground-disabled': token.colorTextDisabled,
    '--sjs-color-background': token.colorBgElevated,
    '--sjs-color-background-hover': token.colorFillTertiary,
    '--sjs-color-background-selected': token.colorPrimaryBg,
    '--sjs-color-background-disabled': token.colorBgContainerDisabled,
    '--sjs-color-background-2': token.colorBgLayout,
    '--sjs-color-background-2-hover': token.colorFillSecondary,
    '--sjs-color-background-2-selected': token.colorPrimaryBgHover,
    '--sjs-color-brand-foreground': token.colorTextLightSolid,
    '--sjs-color-brand-background': token.colorPrimary,
    '--sjs-color-brand-background-hover': token.colorPrimaryHover,
    '--sjs-color-brand-background-selected': token.colorPrimaryActive,
    '--sjs-color-stroke': token.colorBorder,
    '--sjs-color-stroke-hover': token.colorPrimaryHover,
    '--sjs-color-stroke-selected': token.colorPrimary,
    '--sjs-color-stroke-disabled': token.colorBorderSecondary,
    '--sjs-dialog-control-height-sm': `${token.controlHeightSM}px`,
    '--sjs-dialog-control-height': `${token.controlHeight}px`,
    '--sjs-dialog-gap': `${token.marginSM}px`,
    '--sjs-dialog-container-gap': `${token.marginXS}px`,
    '--sjs-dialog-column-gap': `${token.marginXXS}px`,
    '--sjs-dialog-padding': `${token.paddingSM}px`,
    '--sjs-border-radius-m': `${token.borderRadius}px`,
    '--sjs-border-radius-l': `${token.borderRadiusLG}px`,
    '--sjs-border-radius-xl': `${token.borderRadiusLG}px`,
    '--sjs-shadow-4': token.boxShadowSecondary,
    '--sjs-shadow-8': token.boxShadow,
  };
}
