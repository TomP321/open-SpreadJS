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
    <span
      aria-hidden="true"
      className={
        compact
          ? 'gc-designer-color-preview gc-designer-color-preview-toolbar'
          : undefined
      }
      style={{
        display: 'inline-block',
        flexShrink: 0,
        width: token.fontSizeLG,
        height: compact ? undefined : token.fontSizeLG,
        background:
          compact && color === 'transparent' ? token.colorBgContainer : color,
        border: `1px solid ${compact ? token.colorBgContainer : token.colorBorder}`,
        borderRadius: compact ? 0 : token.borderRadiusXS,
      }}
    />
  );
};
