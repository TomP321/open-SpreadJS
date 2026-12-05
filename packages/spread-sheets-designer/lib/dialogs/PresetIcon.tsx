import { type FC } from 'react';
import { theme } from 'antd';
import { gridIcon } from './border-grid-icon.tsx';

interface PresetIconProps {
  kind: 'none' | 'outline' | 'inside';
  disabled?: boolean;
}

export const PresetIcon: FC<PresetIconProps> = ({ kind, disabled }) => {
  const { token } = theme.useToken();
  const gray = disabled ? token.colorBorderSecondary : token.colorBorder;
  const blue = disabled ? token.colorTextDisabled : token.colorPrimary;
  const dashed = { stroke: gray, dash: '3 1' };
  const outer = kind === 'outline' ? { stroke: blue } : dashed;
  const cross = kind === 'inside' ? { stroke: blue } : dashed;
  return gridIcon(27, [0.5, 13.5, 26.5], { outer, cross });
};
