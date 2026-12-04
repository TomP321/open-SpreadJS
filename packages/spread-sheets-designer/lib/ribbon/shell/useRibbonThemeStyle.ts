import { theme } from 'antd';
import type { CSSProperties } from 'react';

type RibbonThemeStyle = CSSProperties & {
  '--designer-font': string;
  '--sjs-color-stroke': string;
};

/** Scope the legacy host font and structural separator variable to the consumer theme. */
export const useRibbonThemeStyle = (): RibbonThemeStyle => {
  const { token } = theme.useToken();
  return {
    '--designer-font': token.fontFamily,
    '--sjs-color-stroke': token.colorBorderSecondary,
    fontFamily: token.fontFamily,
    fontSize: token.fontSize,
    color: token.colorText,
  };
};
