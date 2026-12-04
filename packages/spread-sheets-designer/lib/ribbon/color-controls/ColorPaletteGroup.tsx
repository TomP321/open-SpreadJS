import { Button, Flex, Typography, theme } from 'antd';
import type { FC } from 'react';
import { ColorSwatch } from './ColorSwatch.tsx';

export interface ColorOption {
  label: string;
  color: string;
}

interface ColorPaletteGroupProps {
  title: string;
  options: ColorOption[];
  onPick: (value: string) => void;
}

export const ColorPaletteGroup: FC<ColorPaletteGroupProps> = ({ title, options, onPick }) => {
  const { token } = theme.useToken();
  const size = token.controlHeightSM;
  return (
    <Flex vertical gap={token.paddingXXS} role="group" aria-label={title}>
      <Typography.Text strong>{title}</Typography.Text>
      <Flex wrap="wrap" style={{ width: size * 10 }}>
        {options.map(({ label, color }) => (
          <Button key={label} size="small" type="text" role="menuitem"
            aria-label={label} title={label} tabIndex={-1}
            style={{ width: size, height: size, padding: 0 }}
            onClick={() => onPick(label)}>
            <ColorSwatch color={color} />
          </Button>
        ))}
      </Flex>
    </Flex>
  );
};
