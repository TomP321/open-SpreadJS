import React from 'react';

/* Own grid glyphs: stroke geometry conveys the selected border edges. */
export function gridIcon(
  width: number,
  at: number[],
  lines: {
    outer: { stroke: string; dash?: string };
    cross: { stroke: string; dash?: string };
  },
  extra?: React.ReactNode,
): React.ReactElement {
  const [a0, a1, a2] = at;
  const line = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    style: { stroke: string; dash?: string },
    key: string,
  ): React.ReactElement => (
    <line
      key={key}
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={style.stroke}
      strokeWidth={1}
      strokeDasharray={style.dash}
    />
  );
  return (
    <svg
      width={width}
      height={width}
      viewBox={`0 0 ${width} ${width}`}
      aria-hidden="true"
    >
      {line(a0, a0, a2, a0, lines.outer, 't')}
      {line(a0, a1, a2, a1, lines.cross, 'm')}
      {line(a0, a2, a2, a2, lines.outer, 'b')}
      {line(a0, a0, a0, a2, lines.outer, 'l')}
      {line(a1, a0, a1, a2, lines.cross, 'c')}
      {line(a2, a0, a2, a2, lines.outer, 'r')}
      {extra}
    </svg>
  );
}
