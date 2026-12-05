import type { ReactElement } from 'react';
import type { GlobalToken } from 'antd';
import type { ChartTileKind } from './chart-type-catalog.ts';

export function comboChartTileArt(
  kind: ChartTileKind,
  common: { width: number; height: number; viewBox: string },
  token: GlobalToken,
  blue: string,
  orange: string,
  stroke: string,
): ReactElement {
  const combo = kind === 'comboColumnLineAxis';
  const area = kind === 'comboAreaColumn';
  return (
    <svg {...common} aria-hidden="true">
      {area ? (
        <polygon
          points="6,30 6,20 16,14 28,19 40,12 40,30"
          fill={blue}
          opacity="0.6"
        />
      ) : (
        <>
          <rect x="6" y="16" width="7" height="14" fill={blue} />
          <rect
            x="17"
            y="10"
            width="7"
            height="20"
            fill={token.colorFillSecondary}
            stroke={stroke}
          />
          <rect x="28" y="19" width="7" height="11" fill={blue} />
        </>
      )}
      <polyline points="6,14 18,8 30,13 40,5" fill="none" stroke={orange} />
      {combo && (
        <line
          x1="43"
          y1="4"
          x2="43"
          y2="30"
          stroke={stroke}
          strokeDasharray="2 2"
        />
      )}
      {kind === 'comboCustom' && (
        <path d="M34,30 l7,-7 4,4 -7,7 z" fill={stroke} />
      )}
    </svg>
  );
}
