import type { FC } from 'react';
import { theme } from 'antd';
import { comboChartTileArt } from './combo-chart-tile-art.tsx';
import { roundChartTileArt } from './round-chart-tile-art.tsx';
import type { ChartTileKind } from './chart-type-catalog.ts';

/* ------------------------------------------------------------- tile art --- */

/** The 46 x 34 preview of a tile — our own paths, sized to the measured box.
 *  `sm` scales the same geometry down for the TASK 109 insert-dialog category icons. */
export interface ChartTileArtProps {
  kind: ChartTileKind;
  sm?: boolean;
}

export const ChartTileArt: FC<ChartTileArtProps> = ({ kind, sm }) => {
  const { token } = theme.useToken();
  const stroke = token.colorTextSecondary;
  const blue = token.colorPrimary;
  const orange = token.colorWarning;
  const common = {
    width: sm ? token.fontSizeLG * 2 : token.controlHeight * 1.5,
    height: sm ? token.fontSizeLG * 1.5 : token.controlHeight,
    viewBox: '0 0 46 34',
  };
  switch (kind) {
    case 'column':
      return (
        <svg {...common} aria-hidden="true">
          <rect x="6" y="14" width="7" height="14" fill={blue} />
          <rect
            x="16"
            y="9"
            width="7"
            height="19"
            fill={token.colorFillSecondary}
            stroke={stroke}
          />
          <rect x="26" y="17" width="7" height="11" fill={blue} />
          <rect
            x="36"
            y="6"
            width="7"
            height="22"
            fill={token.colorFillSecondary}
            stroke={stroke}
          />
        </svg>
      );
    case 'columnStacked':
      return (
        <svg {...common} aria-hidden="true">
          <rect x="7" y="16" width="8" height="12" fill={blue} />
          <rect
            x="7"
            y="9"
            width="8"
            height="7"
            fill={token.colorFillSecondary}
            stroke={stroke}
          />
          <rect x="20" y="18" width="8" height="10" fill={blue} />
          <rect
            x="20"
            y="12"
            width="8"
            height="6"
            fill={token.colorFillSecondary}
            stroke={stroke}
          />
          <rect x="33" y="14" width="8" height="14" fill={blue} />
          <rect
            x="33"
            y="7"
            width="8"
            height="7"
            fill={token.colorFillSecondary}
            stroke={stroke}
          />
        </svg>
      );
    case 'bar':
      return (
        <svg {...common} aria-hidden="true">
          <rect x="6" y="6" width="20" height="6" fill={blue} />
          <rect
            x="6"
            y="14"
            width="30"
            height="6"
            fill={token.colorFillSecondary}
            stroke={stroke}
          />
          <rect x="6" y="22" width="14" height="6" fill={blue} />
        </svg>
      );
    case 'line':
      return (
        <svg {...common} aria-hidden="true">
          <polyline
            points="4,26 14,14 24,20 34,8 42,16"
            fill="none"
            stroke={blue}
          />
          <polyline
            points="4,28 14,24 24,26 34,18 42,22"
            fill="none"
            stroke={stroke}
          />
        </svg>
      );
    case 'lineStacked':
      return (
        <svg {...common} aria-hidden="true">
          <polyline
            points="4,26 14,18 24,22 34,12 42,16"
            fill="none"
            stroke={blue}
          />
          <polyline
            points="4,20 14,10 24,14 34,6 42,9"
            fill="none"
            stroke={orange}
          />
        </svg>
      );
    case 'area':
      return (
        <svg {...common} aria-hidden="true">
          <polygon
            points="4,30 4,18 16,12 28,18 42,10 42,30"
            fill={blue}
            opacity="0.75"
          />
        </svg>
      );
    case 'areaStacked':
      return (
        <svg {...common} aria-hidden="true">
          <polygon
            points="4,30 4,22 16,17 28,21 42,15 42,30"
            fill={blue}
            opacity="0.75"
          />
          <polygon
            points="4,17 16,11 28,15 42,8 42,15 28,21 16,17 4,22"
            fill={token.colorFillSecondary}
            stroke={stroke}
          />
        </svg>
      );
    case 'pie':
    case 'doughnut':
      return roundChartTileArt(kind, common, token, blue, stroke);
    case 'scatter':
      return (
        <svg {...common} aria-hidden="true">
          {[6, 15, 23, 31, 40].map((x, i) => (
            <circle key={x} cx={x} cy={26 - i * 4} r="2" fill={blue} />
          ))}
        </svg>
      );
    case 'scatterLines':
      return (
        <svg {...common} aria-hidden="true">
          {[6, 15, 23, 31, 40].map((x, i) => (
            <circle key={x} cx={x} cy={26 - i * 4} r="2" fill={blue} />
          ))}
          <polyline
            points="6,26 15,22 23,18 31,14 40,10"
            fill="none"
            stroke={stroke}
          />
        </svg>
      );
    case 'comboColumnLine':
    case 'comboColumnLineAxis':
    case 'comboAreaColumn':
    case 'comboCustom':
      return comboChartTileArt(kind, common, token, blue, orange, stroke);
    case 'radar':
      return (
        <svg {...common} aria-hidden="true">
          <polygon
            points="23,4 38,14 33,30 13,30 8,14"
            fill="none"
            stroke={stroke}
          />
          <polygon
            points="23,10 32,16 29,25 17,25 14,16"
            fill={blue}
            opacity="0.55"
            stroke={blue}
          />
          <line x1="23" y1="17" x2="23" y2="4" stroke={stroke} />
          <line x1="23" y1="17" x2="38" y2="14" stroke={stroke} />
          <line x1="23" y1="17" x2="33" y2="30" stroke={stroke} />
          <line x1="23" y1="17" x2="13" y2="30" stroke={stroke} />
          <line x1="23" y1="17" x2="8" y2="14" stroke={stroke} />
        </svg>
      );
    case 'treemap':
      return (
        <svg {...common} aria-hidden="true">
          <rect x="6" y="6" width="18" height="22" fill={blue} />
          <rect
            x="26"
            y="6"
            width="14"
            height="10"
            fill={token.colorFillSecondary}
            stroke={stroke}
          />
          <rect
            x="26"
            y="18"
            width="8"
            height="10"
            fill={blue}
            opacity="0.55"
          />
          <rect
            x="36"
            y="18"
            width="4"
            height="10"
            fill={token.colorFillSecondary}
            stroke={stroke}
          />
        </svg>
      );
    default:
      return <svg {...common} aria-hidden="true" />;
  }
};
