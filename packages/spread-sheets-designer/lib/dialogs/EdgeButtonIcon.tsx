import React, { type FC } from 'react';
import { theme } from 'antd';
import { gridIcon } from './border-grid-icon.tsx';

interface EdgeButtonIconProps {
  edge: string;
  active: boolean;
  disabled?: boolean;
}

export const EdgeButtonIcon: FC<EdgeButtonIconProps> = ({ edge, disabled }) => {
  // Dashed grid and consumer accent on the edge the button applies.
  const { token } = theme.useToken();
  const gray = disabled ? token.colorBorderSecondary : token.colorBorder;
  const blue = disabled ? token.colorTextDisabled : token.colorPrimary;
  const grid = {
    outer: { stroke: gray, dash: '3 1' },
    cross: { stroke: gray, dash: '3 1' },
  };
  const accent = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
  ): React.ReactElement => (
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={blue} strokeWidth={1} />
  );
  let extra: React.ReactNode = null;
  switch (edge) {
    case 'top':
      extra = accent(1.5, 1.5, 15.5, 1.5);
      break;
    case 'hInside':
      extra = accent(1.5, 8.5, 15.5, 8.5);
      break;
    case 'bottom':
      extra = accent(1.5, 15.5, 15.5, 15.5);
      break;
    case 'left':
      extra = accent(1.5, 1.5, 1.5, 15.5);
      break;
    case 'vInside':
      extra = accent(8.5, 1.5, 8.5, 15.5);
      break;
    case 'right':
      extra = accent(15.5, 1.5, 15.5, 15.5);
      break;
    case 'diagonalUp':
      extra = accent(3.5, 13.5, 13.5, 3.5);
      break;
    default:
      extra = accent(3.5, 3.5, 13.5, 13.5);
      break;
  }
  return gridIcon(16, [1.5, 8.5, 15.5], grid, extra);
};
