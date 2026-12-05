import { Button, Flex, Typography, theme } from 'antd';
import type { FC } from 'react';
import type { GC } from '@mescius/spread-sheets';

export interface ThemePreviewTileProps {
  name: string;
  colors?: GC.Spread.Sheets.ColorScheme;
  font?: GC.Spread.Sheets.ThemeFont;
  onPick: (name: string) => void;
}

/** Preview colors and fonts are workbook data, not UI theme tokens. */
export const ThemePreviewTile: FC<ThemePreviewTileProps> = ({
  name,
  colors,
  font,
  onPick,
}) => {
  const { token } = theme.useToken();
  const colorSlots = [
    'Background 1',
    'Text 1',
    'Background 2',
    'Text 2',
    'Accent 1',
    'Accent 2',
    'Accent 3',
    'Accent 4',
    'Accent 5',
    'Accent 6',
  ];
  const swatches = colors && colorSlots.map((slot) => colors.getColor(slot));
  return (
    <Button
      type="text"
      size="small"
      block
      role="menuitem"
      title={name}
      aria-label={name}
      data-value={name}
      onClick={() => onPick(name)}
      style={{
        height: 'auto',
        padding: token.paddingXXS,
        whiteSpace: 'normal',
        textAlign: 'start',
      }}
    >
      <Flex
        vertical
        gap={token.paddingXXS}
        style={{ minWidth: 0, width: '100%' }}
      >
        {swatches && (
          <Flex aria-hidden="true" gap={token.paddingXXS} wrap="wrap">
            {swatches.map((color, index) => (
              <span
                key={index}
                className="gc-designer-theme-swatch"
                style={{ background: color }}
              />
            ))}
          </Flex>
        )}
        {font && (
          <Flex aria-hidden="true" wrap="wrap" gap={token.paddingXS}>
            <Typography.Text
              style={{
                fontFamily: font.headingFont(),
                fontSize: token.fontSizeLG,
              }}
            >
              Aa Bb Cc 123
            </Typography.Text>
            <Typography.Text
              type="secondary"
              style={{
                fontFamily: font.bodyFont(),
                fontSize: token.fontSizeSM,
              }}
            >
              Aa Bb Cc 123
            </Typography.Text>
          </Flex>
        )}
        <Typography.Text ellipsis style={{ fontSize: token.fontSizeSM }}>
          {name}
        </Typography.Text>
      </Flex>
    </Button>
  );
};
