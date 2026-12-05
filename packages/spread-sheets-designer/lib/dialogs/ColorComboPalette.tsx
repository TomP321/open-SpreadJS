import { Button, Flex, Typography, theme } from 'antd';
import type { FC } from 'react';
import type { DesignerApi as Designer } from '../designer-api.ts';
import {
  standardColors,
  themeColorBases,
  themeColorNames,
  themeColorTints,
  themeSwatchColor,
} from '../color-gallery.ts';
import { T } from './t.ts';

interface ColorComboPaletteProps {
  designer: Designer;
  label: string;
  onPick: (color: string) => void;
  onMoreColors: () => void;
}

interface SwatchProps {
  label: string;
  color: string;
  onPick: () => void;
}

const Swatch: FC<SwatchProps> = ({ label, color, onPick }) => {
  const { token } = theme.useToken();
  return (
    <Button
      role="menuitem"
      aria-label={label}
      title={label}
      size="small"
      tabIndex={-1}
      style={{ background: color, minWidth: token.controlHeightSM, padding: 0 }}
      onClick={onPick}
    />
  );
};

export const ColorComboPalette: FC<ColorComboPaletteProps> = ({
  designer,
  label,
  onPick,
  onMoreColors,
}) => {
  const { token } = theme.useToken();
  const bases = themeColorBases(designer.getWorkbook().getActiveSheet());
  return (
    <Flex
      vertical
      role="menu"
      aria-label={label}
      gap="small"
      onMouseDown={(event) => event.preventDefault()}
      style={{
        background: token.colorBgElevated,
        boxShadow: token.boxShadowSecondary,
        borderRadius: token.borderRadius,
        padding: token.paddingSM,
        maxWidth: '100vw',
        overflowX: 'auto',
        boxSizing: 'border-box',
      }}
    >
      <Typography.Text strong>
        {T('themeColors', 'Theme Colors')}
      </Typography.Text>
      <Flex vertical gap={token.marginXXS}>
        {themeColorTints.map((row, rowIndex) => (
          <Flex key={rowIndex} gap={token.marginXXS}>
            {row.map((tint, column) => {
              const caption =
                rowIndex === 0
                  ? themeColorNames[column]
                  : `${themeColorNames[column]} ${tint}`;
              const color = themeSwatchColor(bases, column, tint);
              return (
                <Swatch
                  key={caption}
                  label={caption}
                  color={color}
                  onPick={() => onPick(color.toUpperCase())}
                />
              );
            })}
          </Flex>
        ))}
      </Flex>
      <Typography.Text strong>
        {T('standardColors', 'Standard Colors')}
      </Typography.Text>
      <Flex gap={token.marginXXS}>
        {standardColors.map((color) => (
          <Swatch
            key={color}
            label={color}
            color={color}
            onPick={() => onPick(color)}
          />
        ))}
      </Flex>
      <Button
        size="small"
        role="menuitem"
        tabIndex={-1}
        onClick={() => onPick('')}
      >
        {T('noColor', 'No Color')}
      </Button>
      <Button size="small" role="menuitem" tabIndex={-1} onClick={onMoreColors}>
        {T('moreColors', 'More Colors...')}
      </Button>
    </Flex>
  );
};
