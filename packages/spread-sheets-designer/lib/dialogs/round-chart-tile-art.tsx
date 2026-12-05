import type { ReactElement } from 'react';
import type { GlobalToken } from 'antd';

export function roundChartTileArt(
  kind: 'pie' | 'doughnut',
  common: { width: number; height: number; viewBox: string },
  token: GlobalToken,
  blue: string,
  stroke: string,
): ReactElement {
  switch (kind) {
    case 'pie':
      return (
        <svg {...common} aria-hidden="true">
          <circle cx="23" cy="17" r="12" fill={blue} />
          <path
            d="M23,17 L23,5 A12,12 0 0,1 34,12 Z"
            fill={token.colorFillSecondary}
            stroke={stroke}
          />
        </svg>
      );
    case 'doughnut':
      return (
        <svg {...common} aria-hidden="true">
          <circle cx="23" cy="17" r="12" fill={blue} />
          <circle cx="23" cy="17" r="5" fill={token.colorBgContainer} />
          <path
            d="M23,17 L23,5 A12,12 0 0,1 34,12 L26,16 Z"
            fill={token.colorFillSecondary}
            stroke={stroke}
          />
        </svg>
      );
  }
}
