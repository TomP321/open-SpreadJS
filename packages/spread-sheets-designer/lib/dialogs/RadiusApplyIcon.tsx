import { type FC } from 'react';
import { theme } from 'antd';
import { gridIcon } from './border-grid-icon.tsx';

interface RadiusApplyIconProps {
  mode: string;
}

export const RadiusApplyIcon: FC<RadiusApplyIconProps> = ({ mode }) => {
  const { token } = theme.useToken();
  // Grid and rounding glyphs use the active consumer accent and border colors.
  if (mode === 'all')
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        {[
          [0.5, 0.5],
          [8.5, 0.5],
          [0.5, 8.5],
          [8.5, 8.5],
        ].map(([x, y]) => (
          <rect
            key={`${x}-${y}`}
            x={x}
            y={y}
            width="7"
            height="7"
            rx="2.5"
            fill="none"
            stroke={token.colorPrimary}
            strokeWidth="1"
          />
        ))}
      </svg>
    );
  if (mode === 'outer')
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <rect
          x="0.5"
          y="0.5"
          width="15"
          height="15"
          rx="3"
          fill="none"
          stroke={token.colorPrimary}
          strokeWidth="1"
        />
        <line
          x1="8"
          y1="1.5"
          x2="8"
          y2="14.5"
          stroke={token.colorBorder}
          strokeWidth="1"
          strokeDasharray="3 1"
        />
        <line
          x1="1.5"
          y1="8"
          x2="14.5"
          y2="8"
          stroke={token.colorBorder}
          strokeWidth="1"
          strokeDasharray="3 1"
        />
      </svg>
    );
  return gridIcon(16, [0.5, 8, 15.5], {
    outer: { stroke: token.colorBorder, dash: '3 1' },
    cross: { stroke: token.colorBorder, dash: '3 1' },
  });
};
