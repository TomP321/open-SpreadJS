import { theme } from 'antd';
import type { FC } from 'react';

interface ColorSwatchProps {
  color: string;
  compact?: boolean;
}

/** The color is workbook data rather than a UI theme token. */
export const ColorSwatch: FC<ColorSwatchProps> = ({ color, compact }) => {
  const { token } = theme.useToken();
  return (
    <span aria-hidden="true" style={{
      display: 'inline-block',
      flexShrink: 0,
      width: token.fontSizeLG,
      height: compact ? token.paddingXXS : token.fontSizeLG,
      background: color,
      border: `1px solid ${token.colorBorder}`,
      borderRadius: token.borderRadiusXS,
    }} />
  );
};
