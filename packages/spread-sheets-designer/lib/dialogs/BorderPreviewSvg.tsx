import React, { type FC } from 'react';
import type { GCRoot } from '../core-internals.ts';
import { T } from './t.ts';
import { paletteColor } from './palette-colors.ts';
import {
  type BorderEdge,
  type BorderState,
  lineStroke,
} from './border-tab-state.ts';

interface BorderPreviewSvgProps {
  gc: GCRoot;
  state: BorderState;
  onToggle: (edge: BorderEdge) => void;
}

export const BorderPreviewSvg: FC<BorderPreviewSvgProps> = ({
  gc,
  state,
  onToggle,
}) => {
  const W = 160,
    H = 70;
  const shown = (edge: BorderEdge): { style: number; color: string } | null =>
    state.edges[edge] ?? null;
  const resolve = (color: string): string =>
    paletteColor(gc, color === '' ? '#000000' : color);
  const line = (
    edge: BorderEdge,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
  ): React.ReactElement | null => {
    const value = shown(edge);
    if (!value) return null;
    const s = lineStroke(value.style);
    const color = resolve(value.color);
    return (
      <line
        key={edge}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={color}
        strokeWidth={s.w}
        strokeDasharray={s.dash}
      />
    );
  };
  const doubleFix = (
    edge: BorderEdge,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
  ): React.ReactElement | null => {
    const value = shown(edge);
    if (!value || value.style !== 6) return null;
    const color = resolve(value.color);
    const vertical = x1 === x2;
    const offset = vertical
      ? [
          { dx: -1, dy: 0 },
          { dx: 1, dy: 0 },
        ]
      : [
          { dx: 0, dy: -1 },
          { dx: 0, dy: 1 },
        ];
    return (
      <g key={`${edge}-double`}>
        {offset.map((o) => (
          <line
            key={`${edge}-${o.dx}-${o.dy}`}
            x1={x1 + o.dx}
            y1={y1 + o.dy}
            x2={x2 + o.dx}
            y2={y2 + o.dy}
            stroke={color}
            strokeWidth={1}
          />
        ))}
      </g>
    );
  };
  const hotspot = (
    edge: BorderEdge,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
  ): React.ReactElement => (
    <line
      key={`h-${edge}`}
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke="#0000"
      strokeWidth={7}
      className="gc-bd-hotspot"
      onClick={() => onToggle(edge)}
    />
  );
  const lines = [
    line('top', 1, 1, W - 1, 1),
    line('bottom', 1, H - 1, W - 1, H - 1),
    line('left', 1, 1, 1, H - 1),
    line('right', W - 1, 1, W - 1, H - 1),
    line('hInside', 1, H / 2, W - 1, H / 2),
    line('vInside', W / 2, 1, W / 2, H - 1),
    line('diagonalUp', 1, H - 1, W - 1, 1),
    line('diagonalDown', 1, 1, W - 1, H - 1),
    doubleFix('top', 1, 1, W - 1, 1),
    doubleFix('bottom', 1, H - 1, W - 1, H - 1),
    doubleFix('left', 1, 1, 1, H - 1),
    doubleFix('right', W - 1, 1, W - 1, H - 1),
    doubleFix('hInside', 1, H / 2, W - 1, H / 2),
    doubleFix('vInside', W / 2, 1, W / 2, H - 1),
  ];
  const hotspots = [
    hotspot('top', 4, 1, W - 4, 1),
    hotspot('bottom', 4, H - 1, W - 4, H - 1),
    hotspot('left', 1, 4, 1, H - 4),
    hotspot('right', W - 1, 4, W - 1, H - 4),
    hotspot('hInside', 4, H / 2, W - 4, H / 2),
    hotspot('vInside', W / 2, 4, W / 2, H - 4),
    hotspot('diagonalUp', 10, H - 10, W - 10, 10),
    hotspot('diagonalDown', 10, 10, W - 10, H - 10),
  ];
  return (
    <svg
      className="gc-bd-preview"
      width={W}
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      aria-label={T('borderPreview', 'Border preview')}
    >
      <rect x={0} y={0} width={W} height={H} fill="#f5f5f5" stroke="none" />
      {lines}
      {hotspots}
    </svg>
  );
};
