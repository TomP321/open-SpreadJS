import React from 'react';
import { T69, l69, GEARBLUE } from './tab-pieces.tsx';

/* ================================================================================
 * TASK 74 — contextual-tab artwork (Table Design / Chart Design / Sparkline /
 * re-grouped Shape Format). Every glyph is hand-drawn vector geometry here; the
 * motifs (what each official icon *means* and its rough palette) were read from
 * the running trial's rendered tabs — no bitmap, path or colour table was copied.
 * ================================================================================ */
/** Shared mini-chart frame for the contextual families. */
export const frame74 = (
  w = 22,
  h = 17,
  x = 5,
  y = 8,
  stroke = T69.mid,
  fill = T69.white,
): React.ReactElement => (
  <rect
    x={x}
    y={y}
    width={w}
    height={h}
    fill={fill}
    stroke={stroke}
    strokeWidth={1.4}
  />
);

/** Thin table: header band + column rules (Table Design family body). */
export const table74 = (accent: string): React.ReactElement => (
  <>
    <rect
      x={4.5}
      y={5.5}
      width={23}
      height={21}
      fill={T69.white}
      stroke={T69.ink}
      strokeWidth={1.5}
    />
    <rect x={4.5} y={5.5} width={23} height={6} fill={accent} />
    {l69(
      'M4.5 17H27.5M4.5 22.5H27.5M12.5 11.5V26.5M19.5 11.5V26.5',
      '#cfcfcf',
      1.1,
    )}
  </>
);

export const cluster74 = (x: number, y: number, k = 1): React.ReactElement => (
  <g>
    {BARS74.map(([c, h], index) => (
      <rect
        key={index}
        x={x + index * 5 * k}
        y={y - h * k}
        width={4 * k}
        height={h * k}
        fill={c}
      />
    ))}
  </g>
);

export const plus74 = (
  cx: number,
  cy: number,
  s = 5,
  color = T69.green,
): React.ReactElement => (
  <>{l69(`M${cx} ${cy - s}V${cy + s}M${cx - s} ${cy}H${cx + s}`, color, 3)}</>
);

/** Tiny blue database cylinder (data-table badge). */
export const cylinder74 = (x: number, y: number): React.ReactElement => (
  <>
    <path
      d={`M${x} ${y + 2.5}a4.5 2.5 0 0 1 9 0v9a4.5 2.5 0 0 1 -9 0Z`}
      fill={T69.faintBlue}
      stroke={GEARBLUE}
      strokeWidth={1.3}
    />
    {l69(
      `M${x} ${y + 6}a4.5 2.5 0 0 0 9 0M${x} ${y + 9.5}a4.5 2.5 0 0 0 9 0`,
      GEARBLUE,
      1,
    )}
  </>
);

/** Blue double arrow (resize/move accents). */
export const arrow74 = (
  d: string,
  color = GEARBLUE,
  sw = 2.2,
): React.ReactElement => (
  <path
    d={d}
    fill="none"
    stroke={color}
    strokeWidth={sw}
    strokeLinecap="butt"
    strokeLinejoin="miter"
  />
);

/** Quarter-turn curved arrow with head (Shape Format Rotate rows). */
export const rotateArrow74 = (flip: boolean): React.ReactElement => (
  <g transform={flip ? 'translate(32 0) scale(-1 1)' : undefined}>
    <rect
      x={13.5}
      y={11.5}
      width={12}
      height={12}
      fill={T69.faintBlue}
      stroke={GEARBLUE}
      strokeWidth={1.3}
    />
    <path
      d="M27.5 9.5A13 13 0 0 0 6 12"
      fill="none"
      stroke={GEARBLUE}
      strokeWidth={2}
      strokeLinecap="butt"
    />
    <path d="M2.6 12.8L7.6 10.6 7.2 16.2Z" fill={GEARBLUE} />
  </g>
);

/** One row of the Align family: anchor bar + two shape squares. */
export const alignRow74 = (
  anchor: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom',
): React.ReactElement => {
  const vertical = anchor === 'top' || anchor === 'bottom';
  let edge = 15.5;
  if (anchor === 'left' || anchor === 'top') edge = 4.5;
  else if (anchor === 'right' || anchor === 'bottom') edge = 26;
  const bar = vertical ? (
    <rect x={5} y={edge} width={22} height={2.4} fill={T69.graphite} />
  ) : (
    <rect x={edge} y={5} width={2.4} height={22} fill={T69.graphite} />
  );
  const cell = (
    x: number,
    y: number,
    key: string,
    filled: boolean,
  ): React.ReactElement => (
    <rect
      key={key}
      x={x}
      y={y}
      width={8}
      height={8}
      fill={filled ? T69.midBlue : T69.white}
      stroke={GEARBLUE}
      strokeWidth={1.3}
    />
  );
  const pos: Record<string, [number, number][]> = {
    left: [
      [7.5, 6],
      [7.5, 17],
    ],
    center: [
      [11.5, 6],
      [11.5, 17],
    ],
    right: [
      [15.5, 6],
      [15.5, 17],
    ],
    top: [
      [6, 7.5],
      [17, 7.5],
    ],
    middle: [
      [6, 11.5],
      [17, 11.5],
    ],
    bottom: [
      [6, 15.5],
      [17, 15.5],
    ],
  };
  const pair = pos[anchor] ?? pos.left;
  return (
    <>
      {bar}
      {cell(...pair[0], 'a', anchor !== 'middle' && anchor !== 'center')}
      {cell(...pair[1], 'b', false)}
    </>
  );
};

/** Distribute rows: three squares + double arrow showing even gaps. */
export const distribute74 = (horizontal: boolean): React.ReactElement => (
  <g transform={horizontal ? undefined : 'rotate(90 16 16)'}>
    {[4.5, 12.5, 20.5].map((x, index) => (
      <rect
        key={index}
        x={x}
        y={11.5}
        width={9}
        height={9}
        fill={index === 1 ? T69.midBlue : T69.white}
        stroke={GEARBLUE}
        strokeWidth={1.3}
      />
    ))}
    {arrow74(
      'M2.5 5.5H29.5M6.5 2.5L2.5 5.5L6.5 8.5M25.5 2.5L29.5 5.5L25.5 8.5',
      T69.graphite,
      1.8,
    )}
  </g>
);

/** Clustered 4-series bars (chart family body). */
const BARS74: [string, number][] = [
  ['#4472c4', 12],
  ['#ed7d31', 7],
  ['#a5a5a5', 9],
  ['#ffc000', 5],
];
